---
title: "Laravel MongoDB Relationships — v4.0.0"
description: "Archived Laravel MongoDB Relationships v4.0.0 (commit 3a1fac8, 2026-12-11): requirements, changes since 3.1.1 and the README shipped with the tag."
permalink: /laravel-mongo-auto-sync/v4.0.0/
packageVersion: "v4.0.0"
sourceCommit: 3a1fac845c41c42c17534b48481810971dd63098
documentationSnapshot: true
documentationArchive: generated-tag
---
# Laravel MongoDB Relationships v4.0.0

This archived page describes tag `v4.0.0` of [offline-agency/laravel-mongo-auto-sync](https://github.com/offline-agency/laravel-mongo-auto-sync). It is generated from the repository at that tag: the manifest, the history since the previous tag and the README shipped with the release. It is not a reviewed guide; read the [current documentation](/laravel-mongo-auto-sync/) for the maintained release (v4.6.0).

## Release

| Fact | Value |
| --- | --- |
| Tag | [v4.0.0](https://github.com/offline-agency/laravel-mongo-auto-sync/releases/tag/v4.0.0) |
| Commit | [`3a1fac845c41c42c17534b48481810971dd63098`](https://github.com/offline-agency/laravel-mongo-auto-sync/tree/3a1fac845c41c42c17534b48481810971dd63098) |
| Commit date | 2026-12-11 |
| Composer package | `offline-agency/laravel-mongo-auto-sync` |
| Packagist | Version `v4.0.0`, source reference matches this commit (checked 2026-12-29) |
| Declared license | MIT |

## Requirements

Declared in `composer.json` `require`:

- `php`: `^8.4`
- `ext-json`: `*`
- `ext-mongodb`: `^2.4`
- `laravel/framework`: `^12.69|^13.30`
- `mongodb/laravel-mongodb`: `^5.12.2`
- `nunomaduro/termwind`: `^2.3`

## Changes since 3.1.1

[Compare 3.1.1...v4.0.0 on GitHub](https://github.com/offline-agency/laravel-mongo-auto-sync/compare/3.1.1...v4.0.0).

137 non-merge commits and 234 changed files.

Commits:

- `6088a1d` test: match the package part of the invalid JSON message
- `14e5121` docs: document the 4.0 review fixes, behaviour changes and known issues
- `6ebabad` fix(referenced): keep the BSON type of referenced child ids
- `a6f1db2` fix(sync): find string-hex targets in the job and in the target cleanup
- `6c9d2b2` fix(jobs): queue SyncTargetJob after the transaction commits
- `97a1b30` fix(sync): project non-editable fields from the stored source
- `d7bf3ee` fix(embedded): check every embedded document before the first write
- `db8a1ee` fix(referenced): delete referenced children through their own destroyWithSync
- `24802a8` fix(referenced): a custom local key cannot move a relationship to other children
- `c463ee0` fix(request): reject relationship payloads that are not valid JSON
- `fbdf749` docs: referenced write guarantees, revisions, client ids and the transaction option
- `33361f2` feat(referenced): optimistic concurrency for referenced children (\_sync\_revision)
- `350847b` chore(config): remove the unused fb\_id key
- `0914ca9` test: cover joining a transaction the caller started with beginTransaction()
- `c6fee03` feat: opt-in 'transaction' option for storeWithSync, updateWithSync and destroyWithSync
- `048a3fb` feat(referenced): idempotent child creation with client ids ('clientIds')
- `7a3e87a` fix(referenced): no updated/deleted events for a constrained write that matched nothing
- `7963cf5` ci: skip PHP 8.6 with Laravel 13 until Pest supports it
- `9ea4682` ci: pin the reference job to laravel-mongodb 5.12.2
- `0b5d9e6` docs(compatibility): refresh the issue triage against develop
- `b29809a` fix(console): benchmark only the documents the command inserts
- `1015481` ci: pin the reference job to laravel-mongodb 5.12.2
- `584a6ee` ci: publish releases with offline-agency/conventional-release-action
- `32fc0e6` ci: pin the reference job to laravel-mongodb 5.12.2
- `03f8065` ci: pin the reference job to laravel-mongodb 5.12.2
- `4e4fbb0` fix: reject a missing embedded relationship key before writing, fix the nested keep tests
- `9ebdc4d` fix: keep mode leaves stored documents, nested relationships and the caller's request alone
- `ff8adf9` style: pint
- `4475a1f` feat: a keep-mode store stores the omitted relationships empty
- `fa487bc` feat: missing\_relationships config to keep the relationships a full request omits
- `4083c96` fix(ids): keep the BSON type of integer keys through target sync
- `218fb74` docs: update upgrade memory
- `4f6ede6` ci: publish releases automatically on merge
- `4e4150e` test: reach 100% code coverage
- `900966e` docs: update upgrade memory
- `13d00a9` chore(release): prepare 4.0.0
- `ac1c6e7` docs: split documentation by major version
- `e9a2a03` chore(php): support PHP 8.4, 8.5 and 8.6
- `af6261b` style: apply Pint and fix PHPStan level 5 findings
- `4cbae03` chore(qa): add Larastan and Pint
- …and 97 more (see the comparison)

Changed files:

- deleted `.codacy.yml`
- modified `.github/workflows/build-ci.yml`
- modified `.gitignore`
- deleted `.scrutinizer.yml`
- deleted `.styleci.yml`
- added `BENCHMARK.md`
- added `CHANGELOG.md`
- modified `Dockerfile`
- modified `README.md`
- added `UPGRADE-4.0.md`
- modified `composer.json`
- deleted `composer.lock`
- modified `config/laravel-mongo-auto-sync.php`
- modified `docker-compose.yml`
- added `docs/architecture/change-stream-adapter.md`
- added `docs/architecture/durable-sync-delivery.md`
- added `docs/architecture/projection-services.md`
- added `docs/architecture/recursive-target-sync.md`
- added `docs/architecture/stale-write-protection.md`
- added `docs/compatibility/issue-triage.md`
- added `docs/compatibility/roadmap.md`
- added `docs/compatibility/source-lock.json`
- added `docs/compatibility/test-matrix.md`
- added `docs/compatibility/upstream-map.md`
- added `docs/plans/2026-10-pr40-review-fixes.md`
- added `docs/pr/fix-branch-body.md`
- added `docs/pr/pr-40-body.md`
- added `docs/proposals/geospatial-utilities.md`
- added `docs/referenced-relationships.md`
- added `docs/tenancy.md`
- added `docs/upgrade/extracted_methods.php`
- added `docs/verification/issue-46-acceptance.md`
- deleted `phpcs.xml`
- modified `phpstan.neon`
- renamed `phpunit.xml` → `phpunit.xml.dist`
- added `pint.json`
- added `src/Console/AnalyseDatabase.php`
- added `src/Console/BenchmarkCommand.php`
- added `src/Console/CheckModelConfig.php`
- modified `src/Console/DropCollection.php`
- modified `src/Console/GenerateModelDocumentation.php`
- added `src/Console/SyncCollection.php`
- added `src/Context/SyncContext.php`
- added `src/Context/SyncContextResolver.php`
- added `src/Eloquent/Builder.php`
- added `src/Eloquent/EmbedsRelationships.php`
- added `src/Eloquent/Model.php`
- added `src/Exceptions/ConstrainedWriteMissedException.php`
- added `src/Exceptions/InvalidConfigurationException.php`
- added `src/Exceptions/InvalidRelationshipException.php`
- added `src/Exceptions/InvalidRequestException.php`
- added `src/Exceptions/ModelNotFoundException.php`
- added `src/Exceptions/MongoAutoSyncException.php`
- added `src/Exceptions/ReferencedConflictException.php`
- added `src/Exceptions/SyncContextException.php`
- modified `src/Extensions/MongoCollection.php`
- added `src/Helpers/SyncHelper.php`
- modified `src/Http/Models/MDModel.php`
- added `src/Jobs/SyncTargetJob.php`
- modified `src/MongoAutoSyncServiceProvider.php`
- …and 174 more (see the comparison)

## README at v4.0.0

Shipped as [`README.md`](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/3a1fac845c41c42c17534b48481810971dd63098/README.md). Headings are shifted one level, HTML markup is reduced to text and images, repository links are kept only when their target exists at this tag, and external links verified as unreachable are shown as text.

::: v-pre
### Laravel MongoDB Relationships
[![Latest Stable Version](https://poser.pugx.org/offline-agency/laravel-mongo-auto-sync/v/stable)](https://packagist.org/packages/offline-agency/laravel-mongo-auto-sync)
[![Total Downloads](https://img.shields.io/packagist/dt/offline-agency/laravel-mongo-auto-sync.svg?style=flat-square)](https://packagist.org/packages/offline-agency/laravel-mongo-auto-sync)
[![Build Status](https://img.shields.io/github/actions/workflow/status/offline-agency/laravel-mongo-auto-sync/build-ci.yml)](https://github.com/offline-agency/laravel-mongo-auto-sync/actions)
[![MIT Licensed](https://img.shields.io/badge/license-MIT-brightgreen.svg?style=flat-square)](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/3a1fac845c41c42c17534b48481810971dd63098/LICENSE.md)

This package provides a better support for [MongoDB](https://www.mongodb.com) relationships in [Laravel](https://laravel.com/) Projects.
At low level all CRUD operations has been handled by [mongodb/laravel-mongodb](https://github.com/mongodb/laravel-mongodb)

#### Features
- Sync changes between collection with relationships after CRUD operations
    - EmbedsOne & EmbedsMany 
    
###### Example without our package
  
  ``` php
  //create a new Article with title "Game of Thrones" with Category "TV Series"
  //assign data to $article       
  $article->save();
  /*
  Article::class {
    'title' => 'Game of Thrones',
    'category' => Category::class {
        'name' => 'TV Series'
     }
  }
  */
  
  //Retrieve 'TV Series' category
  $category = Category::where('name', 'TV Series')->first();
  /*
    Category::class {
        'name' => 'Game of Thrones',
        'articles' => null
    }
  */ 
  ```
  
The sub document article has not been updated with the new article. So you will need some extra code to write in order to see the new article it in the category page. The number of sync depends on the number of the relationships and on the number of the entry in every single EmbedsMany relationships.
  
Total updates = ∑ (entry in all EmbedsMany relationships) + ∑ (EmbedsOne relationships)
  
As you can see the lines of extra code can rapidly increase, and you will write many redundant code.
 
###### Example with our package
  
  ``` php
  //create a new Article with title "Game of Thrones" with Category "TV Series"
  $article->storeWithSync($request);
  /*
  Article::class {
    'title' => 'Game of Thrones',
    'category' => Category::class {
        'name' => 'TV Series'
    }
  }
   */
  //Retrieve 'TV Series' category
  $category = Category::where('name', 'TV Series')->first();   
 /*
  Category::class {
    'name' => 'Game of Thrones',
    'articles' => Article::class {
        'title' => 'Game of Thrones'
    }
  }
  */ 
  ```
The sub document article has been updated with the new article, with no need of extra code :tada: 

You can see the new article on the category page because the package synchronizes the information for you by reading the Model Setup.
  
**These example can be applied for all write operations on the database.**
- Referenced sub documents (`HasOne` / `HasMany`): see [docs/referenced-relationships.md](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/3a1fac845c41c42c17534b48481810971dd63098/docs/referenced-relationships.md)
- Handle sub document as Model in order to exploit Laravel ORM support during write operation (without sync feature) [TO BE TEST] 
- Handle referenced sub document as Model in order to exploit Laravel ORM support during write operation (without sync feature) [TO DO] 
- Advance cast field support

#### Use cases
- Blog: see demo [here](https://github.com/offline-agency/laravel-mongodb-blog)
- Ecommerce
- API System for mobile application o for generated static site
- Any projects that require fast read operations and (slow) write operations that can be run on background

#### Installation

```bash
composer require offline-agency/laravel-mongo-auto-sync
```
##### Laravel version Compatibility

| Laravel     | PHP    | Package     |
| ----------- | ------ | ----------- |
| 12.69+ / 13.30+ | 8.4, 8.5, 8.6 | 4.x     |
| 5.x - 8.x   | ≥ 7.4  | 2.x / 3.x   |

PHP 8.6 is tested with Laravel 12 only: Pest does not support PHP 8.6 with Laravel 13 yet.

Package 4.x requires `laravel/framework` ^12.69 | ^13.30, `mongodb/laravel-mongodb` ^5.12.2 and `ext-mongodb` ^2.4 (with `mongodb/mongodb` 2.4.2 or later), and is tested on MongoDB 7.0 and 8.0 standalone and on a MongoDB 8.0 replica set. Details and the exact verified combinations: [docs/compatibility](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/3a1fac845c41c42c17534b48481810971dd63098/docs/compatibility/test-matrix.md).

Upgrading from 3.x? Read [UPGRADE-4.0.md](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/3a1fac845c41c42c17534b48481810971dd63098/UPGRADE-4.0.md).

#### Documentation
You can find the documentation [here](https://docs.offlineagency.com/laravel-mongo-auto-sync/)

#### Configuration

Publish the configuration file using:
```bash
php artisan vendor:publish --provider="OfflineAgency\MongoAutoSync\MongoAutoSyncServiceProvider" --tag="config"
```

Available options:

| Key | Env variable | Default | Description |
| --- | --- | --- | --- |
| `model_path` | | `app_path('Models')` | Path to your models (used by the console commands). |
| `model_namespace` | | `App\Models` | Namespace of your models. |
| `use_background_sync` | `MONGO_AUTO_SYNC_BACKGROUND_SYNC` | `false` | `false`: target collections are updated synchronously inside `storeWithSync()` / `updateWithSync()` / `destroyWithSync()`. `true`: the target updates are dispatched as a queued `SyncTargetJob` (eventual consistency): a queue worker must be running. |
| `queue_connection` | `MONGO_AUTO_SYNC_QUEUE_CONNECTION` | `null` | Queue connection used by `SyncTargetJob` (`null` = the application default). |
| `queue_name` | `MONGO_AUTO_SYNC_QUEUE_NAME` | `null` | Queue name used by `SyncTargetJob` (`null` = the connection default). |
| `logging` | `MONGO_AUTO_SYNC_LOGGING` | `false` | Log `storeWithSync` / `updateWithSync` calls at `debug` level. |

A full request must contain every relationship declared in `$mongoRelation` (send `null`, `""` or `"[]"` for an empty one), otherwise `InvalidRequestException` is thrown before anything is written: see [UPGRADE-4.0.md](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/3a1fac845c41c42c17534b48481810971dd63098/UPGRADE-4.0.md). Partial requests are an option of the sync methods, not a config key: `$model->updateWithSync($request, $data, ['request_type' => 'partial'])`.

Applications whose forms post only the relationships they edit can set `missing_relationships` to `keep` (`MONGO_AUTO_SYNC_MISSING_RELATIONSHIPS=keep`): a full request without a relationship key then keeps the stored relationship and refreshes its targets, as a partial request does. Plain fields are still required. The default, `throw`, is the behaviour described above.

##### Background sync

With `use_background_sync=true`, saving or deleting a model dispatches a `SyncTargetJob` for each relationship with a target whose references or data changed. The job carries ids only (no request data), rebuilds the mini model from the stored source when it runs, and writes the targets with atomic MongoDB updates: running a job twice gives the same final state, and jobs of different sources on the same target do not overwrite each other. Jobs of **the same source** are not ordered: two of them running at the same time can leave the older mini model on a target (see [roadmap B](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/3a1fac845c41c42c17534b48481810971dd63098/docs/compatibility/roadmap.md) and [stale-write protection](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/3a1fac845c41c42c17534b48481810971dd63098/docs/architecture/stale-write-protection.md)), and each job carries the `target_additional_data` of its own request, so an older override can win. A call that changes only `target_additional_data` (no field of the source, no reference) dispatches no job: the override reaches the targets with the next change of the source. A job dispatched inside a transaction (`DB::transaction()` or the `transaction` option) is queued when the transaction commits and dropped when it rolls back (`ShouldQueueAfterCommit`); laravel-mongodb does not report a `transaction()` whose callback failed, so a job registered in a failed transaction of your own runs at the next commit on the connection, where it only finds the stored state (see UPGRADE-4.0.md). Run a worker on the configured connection and queue, for example:

```bash
php artisan queue:work --queue=mongo_auto_sync
```

Nested targets (level > 1) are not synchronised, on either path.

Sources stored on another connection or in a tenant database are synced in their own database, on both paths: see [docs/tenancy.md](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/3a1fac845c41c42c17534b48481810971dd63098/docs/tenancy.md).

One `storeWithSync()` / `updateWithSync()` dispatches at most one job per relationship, even though it saves the model more than once; an operation that changes nothing dispatches none. Group your own saves the same way with `withCoalescedTargetSync()`:

```php
$subItem->withCoalescedTargetSync(function (SubItem $subItem) {
    $subItem->navigation = $first;  $subItem->save();
    $subItem->navigation = $second; $subItem->save();
});   // one job: the final navigation, and both previous ones to clean
```

The grouping is kept in memory for the operation only: if the operation throws, the work already saved is still dispatched before the exception is rethrown, but a crash of the process loses it (durable delivery is a separate design, [docs/architecture/durable-sync-delivery.md](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/3a1fac845c41c42c17534b48481810971dd63098/docs/architecture/durable-sync-delivery.md)).

##### Disabling target sync for one operation

Write a source (and its own embedded / referenced relationships) without touching or scheduling the targets of that operation ([#45](https://github.com/offline-agency/laravel-mongo-auto-sync/issues/45), [#47](https://github.com/offline-agency/laravel-mongo-auto-sync/issues/47)):

```php
$article->storeWithSync($request, [], ['sync_targets' => false]);
$article->updateWithSync($request, [], ['sync_targets' => false]);
$article->destroyWithSync(false);           // the source is deleted, targets and referenced children are left as they are

$article->withoutTargetSync(function (Article $article) {
    $article->title = ['en' => 'Draft'];
    $article->save();                        // no target write, no SyncTargetJob for this instance
});
```

The switch applies to the model instance and the operation only: validation (#55), referenced-child ownership (#46) and every Eloquent / package event still run; other models saved inside the callback keep syncing; scopes nest and are restored after an exception. It does not cancel jobs queued by **earlier** operations: such a job rebuilds the mini model from the stored source when it runs, so it can still propagate values written with the switch off.

#### Console Commands

##### Check Model Configuration
Validate your model configurations and relationships:
```bash
php artisan mongo-sync:check-config
```

##### Analyse Database
Check that every embedded reference with a target (`EmbedsOne` / `EmbedsMany`) points to an existing target document that embeds the source back:
```bash
php artisan mongo-sync:analyse [--fix]
```
- Models are discovered under `model_path` (sub-directories keep their sub-namespace) and in `other_models`; abstract and non-model classes are skipped, an absent optional `other_models` class is only noted.
- Exit code `0` only when the scan finds no anomaly and no error; `1` for a missing target, a missing back reference, an invalid configuration, an unreadable relation or a `HasOne`/`HasMany` relation with a target (not supported by the analyser).
- Without `--fix` nothing is written and no job is dispatched. With `--fix` at most one `SyncTargetJob` per source document and relation is dispatched (on `queue_connection` / `queue_name`) for missing back references; deleted targets are never recreated. The exit code stays `1`: run the command again after the worker to confirm.
- `--fix` treats the scanned document (the side holding the reference) as authoritative. A target whose `EmbedsOne` inverse already embeds another document is reported as a conflict and not repaired. The synchronous `updateWithSync()` does not clear `EmbedsOne` targets that a source stops referencing (3.x behaviour), so such stale copies appear as conflicts.
- Class names are compared case-insensitively; a model that cannot be loaded, a namespace that matches no class in `model_path` and a malformed `other_models` are configuration errors.
- The scan reads documents one by one: it is not a consistent snapshot, it does not compare embedded values and it does not look for orphan copies on the target side.

##### Sync Collection
Dispatch a `SyncTargetJob` for every document of a model:
```bash
php artisan mongo-sync:sync-collection "App\Models\Article"
```

##### Benchmark
Measure insert, read, update and delete times for a model:
```bash
php artisan mongo-sync:benchmark "App\Models\Article" 100
```
It creates `count` documents with `save()`, reads, touches and deletes only those, and removes them at the end (also when an operation fails); existing documents are never read or changed. It runs only in the `local` and `testing` environments unless `--force` is passed.

##### Generate Model Documentation
Generate PHPDoc for your models:
```bash
php artisan model-doc:generate {collection_name}
```

#### Exceptions

The package throws specific exceptions for better error handling:
- `InvalidConfigurationException`: Model or relationship configuration errors.
- `ModelNotFoundException`: Target model cannot be found.
- `InvalidRelationshipException`: Invalid relationship type.
- `InvalidRequestException`: Invalid request data.

#### Troubleshooting

- **Sync not working?** Set `MONGO_AUTO_SYNC_LOGGING=true` and check the debug logs starting with `storeWithSync` or `updateWithSync`. With background sync enabled, make sure a queue worker is running.
- **Model not found?** Ensure your `model_path` and `model_namespace` in config are correct.
- **Invalid configuration?** Run `php artisan mongo-sync:check-config` to identify issues.

#### Testing
Run the tests with:
``` bash
composer test
```

#### Roadmap :rocket:
- Nested target synchronisation (level > 1).
- Better support for all field types.
- Add more tests.
- Nested relationships.
- Benchmark MongoDB vs Mysql (write and read operation).
- Fix typo errors.

#### Contributing
Please see [CONTRIBUTING](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/3a1fac845c41c42c17534b48481810971dd63098/CONTRIBUTING.md) for details.

#### Security
If you discover any security-related issues, please email support@offlineagency.com instead of using the issue tracker.

#### Credits
- [Giacomo Fabbian](https://github.com/Giacomo92)

- [All Contributors](https://github.com/offline-agency/laravel-mongo-auto-sync/graphs/contributors)

#### About us
Offline Agency is a web design agency based in Padua, Italy. You'll find an overview of our projects [on our website](https://offlineagency.it/#home).

#### License
The MIT License (MIT). Please see [License File](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/3a1fac845c41c42c17534b48481810971dd63098/LICENSE.md) for more information.
:::
