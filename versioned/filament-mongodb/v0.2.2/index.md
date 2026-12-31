---
title: "Filament MongoDB — v0.2.2"
description: "Archived Filament MongoDB v0.2.2 (commit 994798a, 2026-12-08): requirements, changes since v0.2.1 and the README shipped with the tag."
permalink: /filament-mongodb/v0.2.2/
packageVersion: "v0.2.2"
sourceCommit: 994798a40b04f5340b5e2cea614240141e097838
documentationSnapshot: true
documentationArchive: generated-tag
---
# Filament MongoDB v0.2.2

This archived page describes tag `v0.2.2` of [offline-agency/filament-mongodb](https://github.com/offline-agency/filament-mongodb). It is generated from the repository at that tag: the manifest, the history since the previous tag and the README shipped with the release. It is not a reviewed guide; read the [current documentation](/filament-mongodb/) for the maintained release (v0.3.0).

## Release

| Fact | Value |
| --- | --- |
| Tag | [v0.2.2](https://github.com/offline-agency/filament-mongodb/releases/tag/v0.2.2) |
| Commit | [`994798a40b04f5340b5e2cea614240141e097838`](https://github.com/offline-agency/filament-mongodb/tree/994798a40b04f5340b5e2cea614240141e097838) |
| Commit date | 2026-12-08 |
| Composer package | `offline-agency/filament-mongodb` |
| Packagist | Version `v0.2.2`, source reference matches this commit (checked 2026-12-29) |
| Declared license | MIT |

## Requirements

Declared in `composer.json` `require`:

- `php`: `^8.2`
- `ext-mongodb`: `*`
- `filament/filament`: `^5.12.1`
- `illuminate/contracts`: `^11.28|^12.0|^13.0`
- `mongodb/laravel-mongodb`: `^5.4`

## Changes since v0.2.1

[Compare v0.2.1...v0.2.2 on GitHub](https://github.com/offline-agency/filament-mongodb/compare/v0.2.1...v0.2.2).

1 non-merge commit and 1 changed file.

Commits:

- `e3d5fb3` docs: count downloads from packagist in the readme badge

Changed files:

- modified `README.md`

## README at v0.2.2

Shipped as [`README.md`](https://github.com/offline-agency/filament-mongodb/blob/994798a40b04f5340b5e2cea614240141e097838/README.md). Headings are shifted one level, HTML markup is reduced to text and images, repository links are kept only when their target exists at this tag, and external links verified as unreachable are shown as text.

::: v-pre
### Filament MongoDB

Build Filament 5 panels on MongoDB. Use ordinary Eloquent resources, or let selected resources keep embedded copies in sync through [laravel-mongo-auto-sync](https://github.com/offline-agency/laravel-mongo-auto-sync).

[![View continuous integration results for main](https://github.com/offline-agency/filament-mongodb/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/offline-agency/filament-mongodb/actions/workflows/ci.yml?query=branch%3Amain)
[![Total downloads on Packagist](https://img.shields.io/packagist/dt/offline-agency/filament-mongodb)](https://packagist.org/packages/offline-agency/filament-mongodb)
[![View automated release runs](https://github.com/offline-agency/filament-mongodb/actions/workflows/release.yml/badge.svg?branch=main)](https://github.com/offline-agency/filament-mongodb/actions/workflows/release.yml)
[![Pest 5 parallel tests](https://img.shields.io/badge/Pest_5-parallel-24445c)](https://github.com/offline-agency/filament-mongodb/blob/994798a40b04f5340b5e2cea614240141e097838/docs/development.md)
[![Required source line coverage is 100 percent](https://img.shields.io/badge/coverage_gate-100%25-24445c)](https://github.com/offline-agency/filament-mongodb/blob/994798a40b04f5340b5e2cea614240141e097838/scripts/verify-coverage.php)
[![Larastan analysis at level 10](https://img.shields.io/badge/Larastan-level_10-24445c)](https://github.com/offline-agency/filament-mongodb/blob/994798a40b04f5340b5e2cea614240141e097838/phpstan.neon.dist)
[![Laravel Pint code style](https://img.shields.io/badge/code_style-Laravel_Pint-24445c)](https://github.com/offline-agency/filament-mongodb/blob/994798a40b04f5340b5e2cea614240141e097838/pint.json)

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
| Table search and column paths | [Standard path](https://github.com/offline-agency/filament-mongodb/blob/994798a40b04f5340b5e2cea614240141e097838/docs/standard-path.md) |
| Models, forms, tenancy and supported actions | [Synchronised resources](https://github.com/offline-agency/filament-mongodb/blob/994798a40b04f5340b5e2cea614240141e097838/docs/synchronised-resources.md) |
| How deletions work and how to recover them | [Deletions and recovery](https://github.com/offline-agency/filament-mongodb/blob/994798a40b04f5340b5e2cea614240141e097838/docs/deletions.md) |
| Tests, coverage, consumers and benchmark | [Development](https://github.com/offline-agency/filament-mongodb/blob/994798a40b04f5340b5e2cea614240141e097838/docs/development.md) |
| How versions are published | [Releases](https://github.com/offline-agency/filament-mongodb/blob/994798a40b04f5340b5e2cea614240141e097838/docs/releases.md) |

#### License

This package uses the [MIT License](https://opensource.org/license/mit).
:::
