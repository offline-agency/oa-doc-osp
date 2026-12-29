---
title: "Filament MongoDB — v0.2.1"
description: "Archived Filament MongoDB v0.2.1 (commit 550fc8a, 2026-12-08): requirements, changes since v0.2.0 and the README shipped with the tag."
permalink: /filament-mongodb/v0.2.1/
packageVersion: "v0.2.1"
sourceCommit: 550fc8ae14873f9cee7d9852bc38b5159c3c649c
documentationSnapshot: true
documentationArchive: generated-tag
---
# Filament MongoDB v0.2.1

This archived page describes tag `v0.2.1` of [offline-agency/filament-mongodb](https://github.com/offline-agency/filament-mongodb). It is generated from the repository at that tag: the manifest, the history since the previous tag and the README shipped with the release. It is not a reviewed guide; read the [current documentation](/filament-mongodb/) for the maintained release (v0.3.0).

## Release

| Fact | Value |
| --- | --- |
| Tag | [v0.2.1](https://github.com/offline-agency/filament-mongodb/releases/tag/v0.2.1) |
| Commit | [`550fc8ae14873f9cee7d9852bc38b5159c3c649c`](https://github.com/offline-agency/filament-mongodb/tree/550fc8ae14873f9cee7d9852bc38b5159c3c649c) |
| Commit date | 2026-12-08 |
| Composer package | `offline-agency/filament-mongodb` |
| Packagist | Version `v0.2.1`, source reference matches this commit (checked 2026-12-29) |
| Declared license | MIT |

## Requirements

Declared in `composer.json` `require`:

- `php`: `^8.2`
- `ext-mongodb`: `*`
- `filament/filament`: `^5.12.1`
- `illuminate/contracts`: `^11.28|^12.0|^13.0`
- `mongodb/laravel-mongodb`: `^5.4`

## Changes since v0.2.0

[Compare v0.2.0...v0.2.1 on GitHub](https://github.com/offline-agency/filament-mongodb/compare/v0.2.0...v0.2.1).

5 non-merge commits and 20 changed files.

Commits:

- `63dc982` docs: add a downloads badge to the readme
- `ee2fcc5` docs: shorten the readme and move the reference into docs/
- `57374d5` fix(deletion): refuse other-collection deletes and keep superseded snapshots
- `89b0a7c` test(sync): cover the second review scenarios at their entry points
- `a0c21e4` fix(deletion): keep the snapshot of an unconfirmed deletion on key reuse

Changed files:

- modified `.github/workflows/release.yml`
- modified `README.md`
- added `docs/README.md`
- added `docs/deletions.md`
- added `docs/development.md`
- added `docs/releases.md`
- added `docs/standard-path.md`
- added `docs/synchronised-resources.md`
- modified `src/AutoSync/MongoAutoSyncDriver.php`
- modified `src/AutoSync/PendingDeletion.php`
- modified `src/AutoSync/RelationshipPayload.php`
- modified `src/Exceptions/AutoSyncConfigurationException.php`
- modified `src/Exceptions/IncompleteDeletionException.php`
- modified `tests/Feature/Sync/DeletionRecoveryTest.php`
- modified `tests/Feature/Sync/NamedTargetConnectionTest.php`
- modified `tests/Feature/Sync/TypedKeysTest.php`
- modified `tests/Fixtures/Resources/ArticleResource.php`
- modified `tests/Release/ReadmeAccessibilityTest.php`
- modified `tests/Release/ReleaseTest.php`
- modified `tests/TestCase.php`

## README at v0.2.1

Shipped as [`README.md`](https://github.com/offline-agency/filament-mongodb/blob/550fc8ae14873f9cee7d9852bc38b5159c3c649c/README.md). Headings are shifted one level, HTML markup is reduced to text and images, repository links are kept only when their target exists at this tag, and external links verified as unreachable are shown as text.

::: v-pre
### Filament MongoDB

Build Filament 5 panels on MongoDB. Use ordinary Eloquent resources, or let selected resources keep embedded copies in sync through [laravel-mongo-auto-sync](https://github.com/offline-agency/laravel-mongo-auto-sync).

[![View continuous integration results for main](https://github.com/offline-agency/filament-mongodb/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/offline-agency/filament-mongodb/actions/workflows/ci.yml?query=branch%3Amain)
[![Total downloads of the GitHub releases](https://img.shields.io/github/downloads/offline-agency/filament-mongodb/total)](https://github.com/offline-agency/filament-mongodb/releases)
[![View automated release runs](https://github.com/offline-agency/filament-mongodb/actions/workflows/release.yml/badge.svg?branch=main)](https://github.com/offline-agency/filament-mongodb/actions/workflows/release.yml)
[![Pest 5 parallel tests](https://img.shields.io/badge/Pest_5-parallel-24445c)](https://github.com/offline-agency/filament-mongodb/blob/550fc8ae14873f9cee7d9852bc38b5159c3c649c/docs/development.md)
[![Required source line coverage is 100 percent](https://img.shields.io/badge/coverage_gate-100%25-24445c)](https://github.com/offline-agency/filament-mongodb/blob/550fc8ae14873f9cee7d9852bc38b5159c3c649c/scripts/verify-coverage.php)
[![Larastan analysis at level 10](https://img.shields.io/badge/Larastan-level_10-24445c)](https://github.com/offline-agency/filament-mongodb/blob/550fc8ae14873f9cee7d9852bc38b5159c3c649c/phpstan.neon.dist)
[![Laravel Pint code style](https://img.shields.io/badge/code_style-Laravel_Pint-24445c)](https://github.com/offline-agency/filament-mongodb/blob/550fc8ae14873f9cee7d9852bc38b5159c3c649c/pint.json)

#### Two ways to use it

- **Standard path.** Filament resources on `mongodb/laravel-mongodb` models, plus `MongoSearch` for table search. No extra package.
- **Synchronised path.** A resource opts in with one interface. Creates, edits and deletes go through Auto Sync, so embedded copies on related documents stay up to date.

You can mix both in the same panel.

#### Requirements

| Component | Version |
| --- | --- |
| PHP | 8.4 or 8.5 |
| Laravel | 12 or 13 |
| Filament | 5.12.1 or later |
| MongoDB | Server 8.0, `mongodb/laravel-mongodb` 5.x |
| Auto Sync (synchronised path only) | `dev-develop#4083c96f5c64193189405c8d8110790a7364f3de` |

#### Installation

```bash
composer require offline-agency/filament-mongodb
```

For the synchronised path, also install Auto Sync at the tested commit. It has no stable release with this API yet.

```bash
composer require "offline-agency/laravel-mongo-auto-sync:dev-develop#4083c96f5c64193189405c8d8110790a7364f3de"
```

That commit adds typed integer keys ([laravel-mongo-auto-sync#102](https://github.com/offline-agency/laravel-mongo-auto-sync/pull/102)). Once it is merged, plain `dev-develop` is enough.

Register the plugin on your panel:

```php
use OfflineAgency\FilamentMongoDB\FilamentMongoDBPlugin;

public function panel(Panel $panel): Panel
{
    return $panel
        // ...
        ->plugin(FilamentMongoDBPlugin::make()->autoSync()); // drop ->autoSync() if you only use the standard path
}
```

#### Quick start: standard path

```php
use OfflineAgency\FilamentMongoDB\Tables\MongoSearch;

public static function table(Table $table): Table
{
    return $table
        ->columns([
            TextColumn::make('title')->searchable(),
            TextColumn::make('author.name')->searchable(),
        ])
        ->searchUsing(MongoSearch::using());
}
```

#### Quick start: synchronised path

1. Make the model an Auto Sync `MDModel` with `$items` and `$mongoRelation`.
2. Implement `SyncsWithMongoAutoSync` on the Resource.
3. Use `CreatesWithMongoAutoSync` and `EditsWithMongoAutoSync` on the pages.
4. Use `SyncedDeleteAction` and `SyncedDeleteBulkAction` for deletes.

```php
class ArticleResource extends Resource implements SyncsWithMongoAutoSync
{
    protected static ?string $model = Article::class;

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            TextInput::make('title')->required(),
            // a plain field holding ids: the bridge turns them into embedded copies
            Select::make('categories')->multiple()
                ->options(fn () => Category::query()->pluck('name', 'id')->all()),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([TextColumn::make('title')->searchable()])
            ->recordActions([EditAction::make(), SyncedDeleteAction::make()])
            ->toolbarActions([BulkActionGroup::make([SyncedDeleteBulkAction::make()])]);
    }

    // getPages(): index, create and edit as in any Filament Resource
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
```

If a deletion is interrupted, finish it with:

```bash
php artisan filament-mongodb:resume-deletions
```

#### Documentation

| Topic | Read this |
| --- | --- |
| Table search and column paths | [Standard path](https://github.com/offline-agency/filament-mongodb/blob/550fc8ae14873f9cee7d9852bc38b5159c3c649c/docs/standard-path.md) |
| Models, forms, tenancy and supported actions | [Synchronised resources](https://github.com/offline-agency/filament-mongodb/blob/550fc8ae14873f9cee7d9852bc38b5159c3c649c/docs/synchronised-resources.md) |
| How deletions work and how to recover them | [Deletions and recovery](https://github.com/offline-agency/filament-mongodb/blob/550fc8ae14873f9cee7d9852bc38b5159c3c649c/docs/deletions.md) |
| Tests, coverage, consumers and benchmark | [Development](https://github.com/offline-agency/filament-mongodb/blob/550fc8ae14873f9cee7d9852bc38b5159c3c649c/docs/development.md) |
| How versions are published | [Releases](https://github.com/offline-agency/filament-mongodb/blob/550fc8ae14873f9cee7d9852bc38b5159c3c649c/docs/releases.md) |

#### License

This package uses the [MIT License](https://opensource.org/license/mit).
:::
