<?php

// The models, Resource and pages of filament-mongodb.md, run inside a checkout of the package. See README.md.

namespace OfflineAgency\FilamentMongoDB\Tests\Guide;

use Filament\Actions\BulkActionGroup;
use Filament\Actions\EditAction;
use Filament\Actions\Testing\TestAction;
use Filament\Facades\Filament;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Http\Middleware\DispatchServingFilamentEvent;
use Filament\Panel;
use Filament\Resources\Pages\CreateRecord;
use Filament\Resources\Pages\EditRecord;
use Filament\Resources\Pages\ListRecords;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Support\Facades\DB;
use OfflineAgency\FilamentMongoDB\Actions\SyncedDeleteAction;
use OfflineAgency\FilamentMongoDB\Actions\SyncedDeleteBulkAction;
use OfflineAgency\FilamentMongoDB\Contracts\SyncsWithMongoAutoSync;
use OfflineAgency\FilamentMongoDB\Exceptions\IncompleteDeletionException;
use OfflineAgency\FilamentMongoDB\FilamentMongoDBPlugin;
use OfflineAgency\FilamentMongoDB\Resources\Pages\Concerns\CreatesWithMongoAutoSync;
use OfflineAgency\FilamentMongoDB\Resources\Pages\Concerns\EditsWithMongoAutoSync;
use OfflineAgency\FilamentMongoDB\Tables\MongoSearch;
use OfflineAgency\FilamentMongoDB\Tests\Fixtures\Models\User;
use OfflineAgency\MongoAutoSync\Http\Models\MDModel;

use function Pest\Laravel\actingAs;
use function Pest\Livewire\livewire;

class MiniArticle extends MDModel
{
    protected $items = ['ref_id' => [], 'title' => []];
}
class MiniCategory extends MDModel
{
    protected $items = ['ref_id' => [], 'name' => []];
}
class Article extends MDModel
{
    protected $table = 'guide_articles';

    protected $guarded = [];

    protected $items = ['title' => [], 'status' => []];

    protected $mongoRelation = [
        'categories' => [
            'type' => 'EmbedsMany', 'mode' => 'classic',
            'model' => MiniCategory::class,
            'modelTarget' => Category::class, 'methodOnTarget' => 'articles', 'modelOnTarget' => MiniArticle::class,
        ],
    ];

    public function categories()
    {
        return $this->embedsMany(MiniCategory::class);
    }
}
class Category extends MDModel
{
    protected $table = 'guide_categories';

    protected $guarded = [];

    protected $items = ['name' => []];

    protected $mongoRelation = [
        'articles' => [
            'type' => 'EmbedsMany', 'mode' => 'classic',
            'model' => MiniArticle::class,
            'modelTarget' => Article::class, 'methodOnTarget' => 'categories', 'modelOnTarget' => MiniCategory::class,
        ],
    ];

    public function articles()
    {
        return $this->embedsMany(MiniArticle::class);
    }
}
class Remark extends MDModel
{
    protected $table = 'guide_remarks';

    protected $guarded = [];

    protected $items = ['body' => []];
}
class ParentArticle extends Article
{
    public static string $policy = 'delete';

    public function getMongoRelation(): array
    {
        return ['remarks' => ['type' => 'HasMany', 'model' => Remark::class, 'has-target' => false, 'foreignKey' => 'article_id', 'onParentDelete' => self::$policy]];
    }

    public function remarks()
    {
        return $this->hasMany(Remark::class, 'article_id');
    }
}
class ArticleResource extends Resource implements SyncsWithMongoAutoSync
{
    protected static ?string $model = Article::class;

    protected static ?string $slug = 'guide-articles';

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            TextInput::make('title')->required(),
            Select::make('status')->options(['draft' => 'Draft', 'published' => 'Published'])->required(),
            Select::make('categories')->multiple()
                ->options(fn () => Category::query()->pluck('name', 'id')->all()),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('title')->searchable(),
                TextColumn::make('categories.name')->searchable(),
            ])
            ->searchUsing(MongoSearch::using())
            ->recordActions([EditAction::make(), SyncedDeleteAction::make()])
            ->toolbarActions([BulkActionGroup::make([SyncedDeleteBulkAction::make()])]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ListArticles::route('/'),
            'create' => CreateArticle::route('/create'),
            'edit' => EditArticle::route('/{record}/edit'),
        ];
    }
}
class ParentResource extends ArticleResource
{
    protected static ?string $model = ParentArticle::class;
}
class ListArticles extends ListRecords
{
    protected static string $resource = ArticleResource::class;
}
class CreateArticle extends CreateRecord
{
    use CreatesWithMongoAutoSync;

    protected static string $resource = ArticleResource::class;
}
class EditArticle extends EditRecord
{
    use EditsWithMongoAutoSync;

    protected static string $resource = ArticleResource::class;
}

function stored(string $collection): array
{
    return array_map(fn ($document) => json_decode(json_encode($document), true), DB::connection('mongodb')->getDatabase()->selectCollection($collection)->find()->toArray());
}

beforeEach(function () {
    $panel = Panel::make()->id('guide')->path('guide')->default()
        ->resources([ArticleResource::class])
        ->middleware([DispatchServingFilamentEvent::class])
        ->plugin(FilamentMongoDBPlugin::make()->autoSync());
    Filament::registerPanel($panel);
    Filament::setCurrentPanel($panel);
    $panel->boot();
    \Illuminate\Support\Facades\Route::getRoutes()->refreshNameLookups();
    \Illuminate\Support\Facades\Route::name('filament.guide.')->prefix('guide')->group(function () use ($panel) {
        foreach ($panel->getResources() as $resource) {
            $resource::registerRoutes($panel);
        }
    });
    \Illuminate\Support\Facades\Route::getRoutes()->refreshNameLookups();
    actingAs(User::query()->create(['name' => 'Editor', 'email' => 'editor@example.test']));
});

it('creates, edits, searches and deletes with embedded copies on both sides', function () {
    $news = Category::query()->create(['name' => 'News']);
    $tech = Category::query()->create(['name' => 'Tech']);

    livewire(CreateArticle::class)
        ->fillForm(['title' => 'Hello', 'status' => 'draft', 'categories' => [(string) $news->getKey()]])
        ->call('create')->assertHasNoFormErrors();
    $article = Article::query()->firstOrFail();
    expect(array_column(stored('guide_articles')[0]['categories'], 'name'))->toBe(['News'])
        ->and(array_column(stored('guide_categories')[0]['articles'], 'title'))->toBe(['Hello']);

    livewire(EditArticle::class, ['record' => (string) $article->getKey()])
        ->fillForm(['title' => 'Renamed', 'categories' => [(string) $tech->getKey()]])
        ->call('save')->assertHasNoFormErrors();
    $categories = collect(stored('guide_categories'))->keyBy('name');
    expect($categories['News']['articles'] ?? [])->toBe([])
        ->and(array_column($categories['Tech']['articles'], 'title'))->toBe(['Renamed']);

    livewire(ListArticles::class)->searchTable('ten')->assertCountTableRecords(0)
        ->searchTable('tech')->assertCountTableRecords(1)
        ->callAction(TestAction::make('delete')->table($article));
    $categories = collect(stored('guide_categories'))->keyBy('name');
    expect(stored('guide_articles'))->toBe([])->and($categories['Tech']['articles'] ?? [])->toBe([]);
});

it('shows what happens to referenced children on delete', function (string $policy) {
    ParentArticle::$policy = $policy;
    $parent = ParentArticle::query()->create(['title' => 'With remarks', 'status' => 'draft']);
    Remark::query()->create(['body' => 'Child', 'article_id' => (string) $parent->getKey()]);
    $driver = \OfflineAgency\FilamentMongoDB\AutoSync\MongoAutoSyncDriver::forResource(ParentResource::class);
    $incomplete = false;
    try {
        $driver->delete($parent);
    } catch (IncompleteDeletionException) {
        $incomplete = true;
    }
    expect(stored('guide_articles'))->toBe([]);
    if ($policy === 'retain') {
        expect($incomplete)->toBeFalse()->and(stored('guide_remarks'))->toHaveCount(1);

        return;
    }
    // GUIDE_CHILDREN=deleted with the tested commit, left with the 4.0.0-4.6.0 releases
    $left = getenv('GUIDE_CHILDREN') === 'left';
    expect($incomplete)->toBe($left)->and(stored('guide_remarks'))->toHaveCount($left ? 1 : 0);
})->with(['delete', 'retain']);
