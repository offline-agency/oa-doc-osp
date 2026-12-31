---
title: Filament MongoDB — v0.3 · v0.3.0
description: >-
  Build Filament 5 panels on MongoDB, with working table search and optional
  writes that keep embedded copies in sync through Laravel Mongo Auto Sync.
gitName: filament-mongodb
packageVersion: v0.3.0
sourceCommit: 1344e9d7af2f1b27a991af958a0252d7726c682c
permalink: /filament-mongodb/v0.3/
documentationSnapshot: true
documentationKey: v0.3
documentationChannel: stable
---

# Filament MongoDB

Build [Filament 5](https://filamentphp.com) panels on MongoDB models. There are two ways to use it, and you can mix them in one panel:

- **Standard path**: ordinary Filament Resources on `mongodb/laravel-mongodb` models, plus a table search that works on MongoDB.
- **Synchronised path**: a Resource saves and deletes through [Laravel Mongo Auto Sync](/laravel-mongo-auto-sync/), so the copies embedded in related documents stay up to date.

Start with the standard path. Choose the other only for models that already use Auto Sync, or need it.

This guide describes [release v0.3.0](https://github.com/offline-agency/filament-mongodb/releases/tag/v0.3.0), available on [Packagist](https://packagist.org/packages/offline-agency/filament-mongodb), checked on 30 December 2026. It is a pre-1.0 community package, not an official Filament plugin.

::: warning Deleting records that own other documents
v0.3.0 was built on an unreleased Auto Sync commit. With Auto Sync 4.0.0 to 4.6.0, deleting a record **leaves its `HasMany` / `HasOne` children behind** when they should be deleted with it. [Choose the Auto Sync version](#choose-the-auto-sync-version) before you use the synchronised path. The standard path is not affected.
:::

## Requirements

| | Tested upstream |
| --- | --- |
| PHP | 8.4, 8.5, and 8.6 with Laravel 13 |
| Laravel | 12, 13 |
| Filament | 5.12.1 or later 5.x |
| MongoDB | Server 8.0, `ext-mongodb`, `mongodb/laravel-mongodb` 5.x |

Composer accepts PHP 8.2 and Laravel 11.28 too, but the release CI does not test them. Auto Sync needs PHP 8.4, Laravel 12 or 13 and, from 4.6.0, `ext-mongodb` 2.5.10 or later.

## Standard path

```bash
composer require offline-agency/filament-mongodb:^0.3
```

You need a working [MongoDB connection](https://www.mongodb.com/docs/drivers/php/laravel-mongodb/current/) and a Filament panel. No plugin registration is required for this path.

Filament builds SQL for its table search, which MongoDB cannot run. Replace it with `MongoSearch`:

```php
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use OfflineAgency\FilamentMongoDB\Tables\MongoSearch;

public static function table(Table $table): Table
{
    return $table
        ->columns([
            TextColumn::make('title')->searchable()->sortable(),
            TextColumn::make('author.name')->searchable(),
        ])
        ->searchUsing(MongoSearch::using());
}
```

It keeps Filament's rules: case-insensitive, one match per word in any searchable column, hidden columns skipped, and a column's own `searchable(query: ...)` respected. Special characters are matched literally.

| Column | What is searched |
| --- | --- |
| `title` | The field |
| `metadata.city` | A path inside the document |
| `categories.name`, embedded relationship | The copies stored in the document |
| `author.name`, referenced relationship | The related collection |

The search is a "contains" regular expression, which cannot use an ordinary index efficiently. On large collections, limit the searchable columns or give a column its own query.

Forms, validation, policies, filters, sorting and pagination work as in any Filament application.

## Synchronised path

### Choose the Auto Sync version

| Your synchronised models | Install |
| --- | --- |
| No `HasMany` or `HasOne` children deleted with their parent | A stable release |
| Children deleted with their parent | The commit tested upstream |

A child is deleted with its parent when the relationship declares `'onParentDelete' => 'delete'`, or has a target and no `onParentDelete`.

**Stable release:**

```bash
composer require offline-agency/filament-mongodb:^0.3 "offline-agency/laravel-mongo-auto-sync:^4.6"
```

**Tested commit**, which is older than Auto Sync 4.0.0:

```bash
composer require offline-agency/filament-mongodb:^0.3 "offline-agency/laravel-mongo-auto-sync:dev-master#4083c96f5c64193189405c8d8110790a7364f3de"
```

The upstream README uses `dev-develop` with the same commit. That branch no longer exists, so its command fails.

::: details What goes wrong with a stable release
The bridge deletes the record first, then asks Auto Sync to clean up. Since 4.0.0, Auto Sync deletes children only while it is deleting the parent, so it skips them. The panel reports `IncompleteDeletionException`, the children stay in the database, and `filament-mongodb:resume-deletions` cannot finish the job.

If you must use a stable release with such a relationship, set `'onParentDelete' => 'retain'` and delete the children in your own code.
:::

### Register the plugin

```php
use OfflineAgency\FilamentMongoDB\FilamentMongoDBPlugin;

public function panel(Panel $panel): Panel
{
    return $panel
        // ...
        ->plugin(FilamentMongoDBPlugin::make()->autoSync());
}
```

Keep Filament's default panel middleware, including `DispatchServingFilamentEvent`: the safety checks depend on it.

### Define the models

Here an article embeds a small copy of its categories, and each category embeds a small copy of its articles:

```php
use OfflineAgency\MongoAutoSync\Http\Models\MDModel;

class Article extends MDModel
{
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

class MiniArticle extends MDModel
{
    protected $items = ['ref_id' => [], 'title' => []];
}

class MiniCategory extends MDModel
{
    protected $items = ['ref_id' => [], 'name' => []];
}
```

Put each class in its own file. `ref_id` holds the id of the original document. Every form field must be listed in `$items` or `$mongoRelation`, otherwise the write is refused.

### Create the Resource

Three things differ from an ordinary Resource: the interface, the delete actions, and a plain `Select` holding ids.

```php
use OfflineAgency\FilamentMongoDB\Actions\SyncedDeleteAction;
use OfflineAgency\FilamentMongoDB\Actions\SyncedDeleteBulkAction;
use OfflineAgency\FilamentMongoDB\Contracts\SyncsWithMongoAutoSync;
use OfflineAgency\FilamentMongoDB\Tables\MongoSearch;

class ArticleResource extends Resource implements SyncsWithMongoAutoSync
{
    protected static ?string $model = Article::class;

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            TextInput::make('title')->required(),
            Select::make('status')
                ->options(['draft' => 'Draft', 'published' => 'Published'])
                ->required(),
            Select::make('categories')->multiple() // no ->relationship()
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
```

Add one trait to the create page and one to the edit page:

```php
use OfflineAgency\FilamentMongoDB\Resources\Pages\Concerns\CreatesWithMongoAutoSync;
use OfflineAgency\FilamentMongoDB\Resources\Pages\Concerns\EditsWithMongoAutoSync;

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
```

If the edit page has a delete button, use `SyncedDeleteAction` there too.

### What happens on save

- **Create** adds a copy of the article to each selected category.
- **Edit** refreshes the copies, and moves them when the selection changes.
- **Delete** removes the article and its copies.
- A field **missing** from the form keeps its stored value. An **empty** relationship field removes the links.
- An id that is not among the allowed targets is a form error.

### Actions that are refused

On a synchronised Resource, writes that would skip the copies are stopped before they change anything:

| Refused | Use instead |
| --- | --- |
| Pages without the traits | The two traits above |
| `DeleteAction`, `DeleteBulkAction` | `SyncedDeleteAction`, `SyncedDeleteBulkAction` |
| Create or edit in a modal, replicate, restore, force delete | Full create and edit pages |
| `->relationship()` on an Auto Sync relationship | A plain field with ids |
| Editable columns such as `ToggleColumn` | The edit page |
| Associate and dissociate in relation managers | The field on the form |

Your own actions that call `save()` or `delete()` are **not** intercepted: call Auto Sync there yourself.

### Recover an interrupted deletion

Each deletion is recorded in the `filament_mongodb_pending_deletions` collection until its cleanup ends. If a process stops halfway, list the pending ones, then finish them:

```bash
php artisan filament-mongodb:resume-deletions --dry-run
php artisan filament-mongodb:resume-deletions
```

Use `--connection=NAME` for a named connection, and `--tenant=ID` for each tenant when Auto Sync has a `context_resolver`. If cleanup runs on the queue, also check `php artisan queue:failed`.

A running deletion holds its record for 600 seconds. If yours take longer, create `config/filament-mongodb.php`; the package does not publish one:

```php
return [
    'deletion_lease_seconds' => 1800,
];
```

The upstream guide explains [every status and error](https://github.com/offline-agency/filament-mongodb/blob/1344e9d7af2f1b27a991af958a0252d7726c682c/docs/deletions.md). For tenants, other connections and the full list of supported relationships, see [Synchronised resources](https://github.com/offline-agency/filament-mongodb/blob/1344e9d7af2f1b27a991af958a0252d7726c682c/docs/synchronised-resources.md).

## Testing and evidence

The [CI run](https://github.com/offline-agency/filament-mongodb/actions/runs/48188083856) on the release commit passed. The later weekly compatibility runs fail because they still install the removed `dev-develop` branch.

For this guide, the upstream suite was run on 30 December 2026 with PHP 8.5, Laravel 13.50.0, Filament 5.12.7 and MongoDB 8.0:

| Auto Sync | Passed | Failed |
| --- | --- | --- |
| Tested commit `4083c96` | 339 | 2 |
| 4.6.0 | 300 | 41 |

Two failures are common to both and do not concern saving or deleting. Of the other 39 with 4.6.0, 37 come from the deletion problem described above and two expect a write that Auto Sync now skips when nothing changed. Releases 4.0.0 to 4.5.0 were also run and fail 41 or more tests.

The models, Resource and pages of this guide were run with both versions using [this test](https://github.com/offline-agency/oa-doc-osp/blob/master/maintenance/fixtures/filament-mongodb/GuideTest.php).

## Source, support and license

Use the [repository](https://github.com/offline-agency/filament-mongodb) for source, [issues](https://github.com/offline-agency/filament-mongodb/issues) and [release notes](https://github.com/offline-agency/filament-mongodb/releases). The release has no changelog file, security policy or contribution guide.

The Composer manifest declares the [MIT license](https://opensource.org/license/mit); the repository does not contain a license file.
