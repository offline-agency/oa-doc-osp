---
title: "Laravel MongoDB Relationships — v4.3.0"
description: "Archived Laravel MongoDB Relationships v4.3.0 (commit 9be9b14, 2026-12-13): requirements, changes since v4.2.0 and the README shipped with the tag."
permalink: /laravel-mongo-auto-sync/v4.3.0/
packageVersion: "v4.3.0"
sourceCommit: 9be9b141c6334670fa1145327e1c9e828c9a6115
documentationSnapshot: true
documentationArchive: generated-tag
---
# Laravel MongoDB Relationships v4.3.0

This archived page describes tag `v4.3.0` of [offline-agency/laravel-mongo-auto-sync](https://github.com/offline-agency/laravel-mongo-auto-sync). It is generated from the repository at that tag: the manifest, the history since the previous tag and the README shipped with the release. It is not a reviewed guide; read the [current documentation](/laravel-mongo-auto-sync/) for the maintained release (v4.6.0).

## Release

| Fact | Value |
| --- | --- |
| Tag | [v4.3.0](https://github.com/offline-agency/laravel-mongo-auto-sync/releases/tag/v4.3.0) |
| Commit | [`9be9b141c6334670fa1145327e1c9e828c9a6115`](https://github.com/offline-agency/laravel-mongo-auto-sync/tree/9be9b141c6334670fa1145327e1c9e828c9a6115) |
| Commit date | 2026-12-13 |
| Composer package | `offline-agency/laravel-mongo-auto-sync` |
| Packagist | Version `v4.3.0`, source reference matches this commit (checked 2026-12-29) |
| Declared license | MIT |

## Requirements

Declared in `composer.json` `require`:

- `php`: `^8.4`
- `ext-json`: `*`
- `ext-mongodb`: `^2.5.10`
- `laravel/framework`: `^12.77|^13.46`
- `mongodb/laravel-mongodb`: `^5.12.2`
- `nunomaduro/termwind`: `^2.3`

## Changes since v4.2.0

[Compare v4.2.0...v4.3.0 on GitHub](https://github.com/offline-agency/laravel-mongo-auto-sync/compare/v4.2.0...v4.3.0).

26 non-merge commits and 104 changed files.

Commits:

- `c393f60` test(docs): compare the documented constraints with the committed composer.json
- `09098fe` docs(benchmark): generate the README and BENCHMARK.md tables from the result files
- `5db6e1a` docs: durable background sync (outbox)
- `e609a1b` feat: opt-in durable background sync through a transactional outbox
- `84bf873` style: apply Pint to the docs examples test
- `0bf878d` docs: index the task guides and the maintainer handoff
- `5c5c89a` docs(handoff): add repository metadata, docs site, directory and retest handoffs
- `9517c61` chore(composer): declare homepage and support links
- `fae6583` docs(readme): restructure around the problem, limits and setup
- `071a974` docs(4.x): add task guides whose examples run against MongoDB
- `826ed64` docs(sync-modes): show withCoalescedTargetSync() with a concrete before and after
- `7c1b61e` docs: apply the documentation review findings
- `2d35179` docs(contributing): describe the current setup, checks and conventions
- `2807f74` docs(benchmark): separate the comparative benchmark from the CRUD diagnostic
- `49786c3` docs: date the 4.1.0 release in the changelog and test matrix
- `9d81187` docs: generate llms-full.txt
- `0b25467` test(docs): enforce the README badge and PHP constraint checks
- `1b42a94` docs(4.x): make every PHP snippet of the reference pages valid PHP
- `be47149` docs: add llms.txt index and the llms-full.txt generator
- `3eda143` docs(4.x): mark legacy plans, PR bodies and designs as historical
- `7ddbdcf` docs(4.x): add the canonical 4.x documentation set
- `c72a096` ci: check external documentation links weekly with lychee
- `5152d6c` test(docs): check the documentation against the code
- `dbdd9bd` docs: add the 4.x security and data integrity guide
- `04ea9a7` test: lock in the payload and logging guarantees of synced writes
- `d566d86` docs(readme): restructure the README for 4.x adoption

Changed files:

- added `.github/workflows/docs-links.yml`
- modified `BENCHMARK.md`
- modified `CHANGELOG.md`
- modified `CONTRIBUTING.md`
- modified `README.md`
- modified `UPGRADE-4.0.md`
- added `bin/build-benchmark-summary.php`
- added `bin/build-llms.php`
- modified `composer.json`
- modified `config/laravel-mongo-auto-sync.php`
- modified `docs/4.x/README.md`
- added `docs/4.x/alternatives.md`
- added `docs/4.x/api-reference.md`
- added `docs/4.x/compatibility.md`
- added `docs/4.x/configuration.md`
- added `docs/4.x/consistency.md`
- added `docs/4.x/console-commands.md`
- added `docs/4.x/denormalized-read-models.md`
- added `docs/4.x/durable-sync.md`
- added `docs/4.x/embedded-relationships.md`
- added `docs/4.x/embedsone-embedsmany-propagation.md`
- added `docs/4.x/error-handling.md`
- added `docs/4.x/faq.md`
- added `docs/4.x/getting-started.md`
- added `docs/4.x/installation.md`
- added `docs/4.x/inverse-embedded-relationship-sync.md`
- added `docs/4.x/inverse-sync.md`
- added `docs/4.x/known-limitations.md`
- added `docs/4.x/migration-3x-to-4x.md`
- added `docs/4.x/multi-tenancy.md`
- added `docs/4.x/performance.md`
- added `docs/4.x/queue-workers.md`
- added `docs/4.x/queued-denormalized-sync.md`
- added `docs/4.x/referenced-relationships.md`
- added `docs/4.x/security.md`
- added `docs/4.x/sync-modes.md`
- added `docs/4.x/transactions.md`
- added `docs/4.x/troubleshooting.md`
- modified `docs/architecture/change-stream-adapter.md`
- modified `docs/architecture/durable-sync-delivery.md`
- modified `docs/architecture/projection-services.md`
- modified `docs/architecture/recursive-target-sync.md`
- modified `docs/architecture/stale-write-protection.md`
- modified `docs/compatibility/issue-triage.md`
- modified `docs/compatibility/roadmap.md`
- modified `docs/compatibility/test-matrix.md`
- added `docs/handoff/directory-refresh-drafts.md`
- added `docs/handoff/discovery-retest-protocol.md`
- added `docs/handoff/external-docs-migration.md`
- added `docs/handoff/github-metadata.md`
- modified `docs/plans/2026-10-pr40-review-fixes.md`
- modified `docs/pr/fix-branch-body.md`
- modified `docs/pr/pr-40-body.md`
- modified `docs/proposals/geospatial-utilities.md`
- modified `docs/referenced-relationships.md`
- modified `docs/tenancy.md`
- modified `docs/verification/issue-46-acceptance.md`
- added `llms-full.txt`
- added `llms.txt`
- modified `src/Console/AnalyseDatabase.php`
- …and 44 more (see the comparison)

## README at v4.3.0

Shipped as [`README.md`](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/README.md). Headings are shifted one level, HTML markup is reduced to text and images, repository links are kept only when their target exists at this tag, and external links verified as unreachable are shown as text.

::: v-pre
### Laravel MongoDB Auto Sync — automatic denormalized copy synchronization

In MongoDB you make a page fast by embedding copies of related documents: a post stores the name of its tags, a tag stores the titles of its posts, a contract stores a summary of its client. Every copy must then change when its original changes, be added when a relationship is created and be removed when it is broken or deleted. This package does that for Laravel: you declare each relationship and its inverse once, and the package keeps the copies on both sides in sync, in the same request or on a Laravel queue.

It **extends [mongodb/laravel-mongodb](https://github.com/mongodb/laravel-mongodb)**: your models stay laravel-mongodb Eloquent models and your reads stay plain queries. It is not a replacement ORM, not a backup tool, and not SQL↔MongoDB replication.

Why not only laravel-mongodb's own `embedsOne()` / `embedsMany()`? They store an embedded document inside its parent, which is exactly the right storage; but each embedded copy is an independent value. Nothing links the tag copy inside a post to the tag document, so renaming the tag, deleting a post, or moving a post to another tag leaves stale copies behind unless your code finds and rewrites every one of them, for every relationship and every place that writes.

[![CI](https://github.com/offline-agency/laravel-mongo-auto-sync/actions/workflows/build-ci.yml/badge.svg?branch=master)](https://github.com/offline-agency/laravel-mongo-auto-sync/actions/workflows/build-ci.yml)
[![Coverage](https://img.shields.io/codecov/c/github/offline-agency/laravel-mongo-auto-sync/master)](https://app.codecov.io/gh/offline-agency/laravel-mongo-auto-sync)
[![Latest Stable Version](https://img.shields.io/packagist/v/offline-agency/laravel-mongo-auto-sync)](https://packagist.org/packages/offline-agency/laravel-mongo-auto-sync)
[![Total Downloads](https://img.shields.io/packagist/dt/offline-agency/laravel-mongo-auto-sync)](https://packagist.org/packages/offline-agency/laravel-mongo-auto-sync/stats)
[![PHP version](https://img.shields.io/packagist/dependency-v/offline-agency/laravel-mongo-auto-sync/php)](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/composer.json)
[![Laravel version](https://img.shields.io/packagist/dependency-v/offline-agency/laravel-mongo-auto-sync/laravel/framework?label=laravel)](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/composer.json)
[![License](https://img.shields.io/github/license/offline-agency/laravel-mongo-auto-sync)](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/LICENSE.md)

This README documents **4.x**. Full documentation: [docs/4.x](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/README.md).

#### Before and after

Renaming a post means rewriting its copy in every tag. With plain laravel-mongodb you write it by hand, for this operation and for every other one:

The plain laravel-mongodb models and data used by this snippet

```php
<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class Post extends Model
{
    protected $guarded = [];
}
```

```php
<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class Tag extends Model
{
    protected $guarded = [];
}
```

```php
use App\Models\Post;
use App\Models\Tag;

$tag = Tag::create(['name' => 'Laravel', 'slug' => 'laravel', 'posts' => []]);
$post = Post::create(['title' => 'Hello MongoDB', 'tags' => [['ref_id' => $tag->id, 'name' => 'Laravel', 'slug' => 'laravel']]]);
Tag::where('id', $tag->id)->push('posts', ['ref_id' => $post->id, 'title' => $post->title]);
```

```php
// before: plain laravel-mongodb
$post->update(['title' => 'Hello again']);
Tag::whereIn('id', array_column($post->tags, 'ref_id'))->update(
    ['$set' => ['posts.$[copy].title' => $post->title]],
    ['arrayFilters' => [['copy.ref_id' => $post->id]]],
);
// ...plus $push when a tag is added, $pull when one is removed or the post is deleted,
// and the same again when a tag is renamed, in every controller, job and import that writes.
```

The tag after the update

```json
{
    "_id": "TAG_ID",
    "name": "Laravel",
    "slug": "laravel",
    "posts": [
        {"ref_id": "POST_ID", "title": "Hello again"}
    ]
}
```

With this package the relationship is declared once in the models (quickstart), and the same update, the create, the move and the delete are one call each:

```php
// after: laravel-mongo-auto-sync
$post = Post::findOrFail($id)->updateWithSync($request);
```

Both snippets are executed by the test suite: `tests/Docs/ExamplesTest.php` runs the first one, `tests/Console/ConsoleReadmeQuickstartTest.php` runs the quickstart.

#### What it solves

- **Inverse embedded relationships** (`EmbedsOne`, `EmbedsMany`): when a document stores a copy of another document, the other document can store a copy back, and both stay in sync on create, update, move and delete.
- **Selected fields only**: small "mini" models (`DefaultMini`) list the fields that are copied, so a tag holds a post's title, not its body.
- **Synchronous or queued propagation**: by default the copies are written before `storeWithSync()` / `updateWithSync()` / `destroyWithSync()` return; with background sync a queued `SyncTargetJob` writes them (eventual consistency, idempotent, one job per relationship and operation).
- **No hand-written observers**: the `$push` / `$pull` / `$set` code for every relationship and edge case is replaced by a declaration.
- **Referenced children** (`HasOne` / `HasMany`) written through their parent, with ownership checks, optimistic revisions and optional MongoDB transactions.
- **Operations**: console commands to check the configuration, find broken copies and re-sync a collection; tenant databases through a `SyncContext` resolver.

Writes do more work so that reads touch one document. It fits read-heavy pages: catalogues, blogs, dashboards, APIs for mobile apps.

#### When not to use it

- **Most writes bypass Laravel** (other services, imports through the MongoDB shell): only the package's sync methods (and, in background mode, Eloquent saves) propagate. Consider MongoDB change streams.
- **Plain `save()` everywhere**: in the default synchronous mode a plain `save()`, `update()` or `delete()` changes the document only; the copies follow only through `storeWithSync()`, `updateWithSync()` and `destroyWithSync()`. Background mode also reacts to plain Eloquent saves and deletes.
- **Copies of copies**: nested targets (level 2) are not synchronised.
- **Unbounded or fast-changing relationships**: a tag embedding a million posts, or a price that changes every second, are better served by references and a query.
- **You need history**: snapshots that must never change (an order line) are declared without a target; event sourcing fits audit trails better.

Side-by-side comparison with hand-written observers, `$lookup`, change streams, event sourcing and SQL projections: [docs/4.x/alternatives.md](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/alternatives.md).

#### Requirements

| Requirement | Version |
| --- | --- |
| PHP | ^8.4 (tested: 8.4, 8.5, 8.6) |
| `laravel/framework` | ^12.77 \| ^13.46 |
| `mongodb/laravel-mongodb` | ^5.12.2 |
| `ext-mongodb` | ^2.5.10 |
| MongoDB server | 7.0 and 8.0 standalone, 8.0 replica set (tested); transactions need a replica set or a sharded cluster |

#### Installation

```bash
composer require offline-agency/laravel-mongo-auto-sync
```

The service provider is registered by package discovery. Configure the `mongodb` connection as described by [mongodb/laravel-mongodb](https://www.mongodb.com/docs/drivers/php/laravel-mongodb/current/). Publishing the configuration is optional:

```bash
php artisan vendor:publish --provider="OfflineAgency\MongoAutoSync\MongoAutoSyncServiceProvider" --tag="config"
```

| Key (`config/laravel-mongo-auto-sync.php`) | Env variable | Default | Purpose |
| --- | --- | --- | --- |
| `use_background_sync` | `MONGO_AUTO_SYNC_BACKGROUND_SYNC` | `false` | `true`: a queued `SyncTargetJob` writes the copies (a worker is required). |
| `queue_connection` | `MONGO_AUTO_SYNC_QUEUE_CONNECTION` | `null` | Queue connection of `SyncTargetJob` (`null`: the application default). |
| `queue_name` | `MONGO_AUTO_SYNC_QUEUE_NAME` | `null` | Queue of `SyncTargetJob` (`null`: the connection's default queue). |
| `missing_relationships` | `MONGO_AUTO_SYNC_MISSING_RELATIONSHIPS` | `throw` | A full request without a declared relationship: `throw` an `InvalidRequestException`, or `keep` the stored relationship. |
| `clean_embeds_one_targets` (Unreleased) | `MONGO_AUTO_SYNC_CLEAN_EMBEDS_ONE_TARGETS` | `false` | `true`: the synchronous path also removes the source from the `EmbedsOne` targets it stops referencing and when it is deleted, as the background path does. |
| `durable_sync`, `outbox.*` (Unreleased) | `MONGO_AUTO_SYNC_DURABLE_SYNC` | `false` | `'outbox'`: background sync records transactional outbox intents applied by `mongo-sync:outbox` (replica set); `'outbox_best_effort'` also on a standalone server, without atomicity ([durable background sync](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/durable-sync.md)). |
| `logging` | `MONGO_AUTO_SYNC_LOGGING` | `false` | Log the sync calls at `debug` level (no request values). |
| `context_resolver` | | `null` | A `SyncContextResolver` class for tenant databases selected at runtime ([multi-tenancy](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/multi-tenancy.md)). |
| `model_path`, `model_namespace` | | `app/Models`, `App\Models` | Where the console commands look for models. |
| `other_models` | | `['user' => ...]` | Extra models for the console commands, outside `model_path` (only their `model_namespace` is read). |

Every key in detail: [docs/4.x/configuration.md](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/configuration.md). Installation notes: [docs/4.x/installation.md](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/installation.md).

#### Five-minute quickstart

A post embeds a copy of its tags, and every tag embeds a copy of its posts. Both sides are `MDModel`s; the copies are "mini" models (`DefaultMini`, keyed by `ref_id`) that declare the fields copied to the other side.

`app/Models/Tag.php`, the target of the post's `tags` (and the source of its own `posts`):

```php
<?php

namespace App\Models;

use OfflineAgency\MongoAutoSync\Http\Models\MDModel;

class Tag extends MDModel
{
    protected $items = [
        'name' => [],
        'slug' => [],
    ];

    protected $mongoRelation = [
        'posts' => [
            'type' => 'EmbedsMany',
            'model' => MiniPost::class,        // the copy of a post stored in the tag
            'modelTarget' => Post::class,      // the other side of the relationship
            'methodOnTarget' => 'tags',        // the inverse relationship on Post
            'modelOnTarget' => MiniTag::class, // the copy of this tag stored in the post
        ],
    ];

    public function posts()
    {
        return $this->embedsMany(MiniPost::class);
    }
}
```

`app/Models/Post.php`:

```php
<?php

namespace App\Models;

use OfflineAgency\MongoAutoSync\Http\Models\MDModel;

class Post extends MDModel
{
    protected $items = [
        'title' => [],
        'body' => [],
    ];

    protected $mongoRelation = [
        'tags' => [
            'type' => 'EmbedsMany',
            'model' => MiniTag::class,
            'modelTarget' => Tag::class,
            'methodOnTarget' => 'posts',
            'modelOnTarget' => MiniPost::class,
        ],
    ];

    public function tags()
    {
        return $this->embedsMany(MiniTag::class);
    }
}
```

`app/Models/MiniTag.php` and `app/Models/MiniPost.php`, the embedded copies (only these fields are denormalized):

```php
<?php

namespace App\Models;

use OfflineAgency\MongoAutoSync\Http\Models\DefaultMini;

class MiniTag extends DefaultMini
{
    protected $items = [
        'ref_id' => [],
        'name' => [],
        'slug' => [],
    ];
}
```

```php
<?php

namespace App\Models;

use OfflineAgency\MongoAutoSync\Http\Models\DefaultMini;

class MiniPost extends DefaultMini
{
    protected $items = [
        'ref_id' => [],
        'title' => [],
    ];
}
```

In your controllers, pass the request to the sync methods:

```php
use App\Models\Post;
use App\Models\Tag;

// POST /tags
$tag = (new Tag)->storeWithSync($request);

// POST /posts
$post = (new Post)->storeWithSync($request);

// PUT /posts/{id}
$post = Post::findOrFail($id)->updateWithSync($request);
```

The request of `POST /tags`. A full request contains every relationship declared in `$mongoRelation`: send `null` (or `""`, `"[]"`) for an empty one.

```json
{
    "name": "Laravel",
    "slug": "laravel",
    "posts": null
}
```

The request of `POST /posts`. A relationship is sent as a JSON string (as a form field does) with the `ref_id` of each target and the fields of the mini model; `TAG_ID` is the `_id` of the tag:

```json
{
    "title": "Hello MongoDB",
    "body": "First post",
    "tags": "[{\"ref_id\": \"TAG_ID\", \"name\": \"Laravel\", \"slug\": \"laravel\"}]"
}
```

Stored documents after `POST /posts` (`_id` is an `ObjectId`, `ref_id` its hexadecimal string; `created_at` / `updated_at` and the sync bookkeeping fields `_sync_revision`, `_sync_epoch` and `_sync_refs` are left out, see [concurrency](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/concurrency.md)). The `posts` collection:

```json
{
    "_id": "POST_ID",
    "title": "Hello MongoDB",
    "body": "First post",
    "tags": [
        {"ref_id": "TAG_ID", "name": "Laravel", "slug": "laravel"}
    ]
}
```

The `tags` collection: the package added the copy of the post to the tag, with no extra code:

```json
{
    "_id": "TAG_ID",
    "name": "Laravel",
    "slug": "laravel",
    "posts": [
        {"ref_id": "POST_ID", "title": "Hello MongoDB"}
    ]
}
```

`PUT /posts/{id}` with a new title (the same `tags` value) updates the copy on the tag as well:

```json
{
    "title": "Hello again",
    "body": "First post",
    "tags": "[{\"ref_id\": \"TAG_ID\", \"name\": \"Laravel\", \"slug\": \"laravel\"}]"
}
```

```json
{
    "_id": "TAG_ID",
    "name": "Laravel",
    "slug": "laravel",
    "posts": [
        {"ref_id": "POST_ID", "title": "Hello again"}
    ]
}
```

Sending `"tags": "[]"` removes the post from the tag; `$post->destroyWithSync()` deletes the post and removes its copy from the tag. With `MONGO_AUTO_SYNC_BACKGROUND_SYNC=true` the tag reaches the same state once a queue worker has run the `SyncTargetJob` (see Sync and queue setup).

Rules worth knowing from the start:

- A full request contains every item of `$items` and every relationship of `$mongoRelation`; otherwise `InvalidRequestException` (`Error - 'body' attribute not found in the request.`, `Missing relationship 'tags' in the request.`) is thrown before anything is written.
- A form that posts only some fields uses a partial request: `$post->updateWithSync($request, [], ['request_type' => 'partial'])`.
- A relationship is sent as a JSON **string**, and each object carries every field of the mini model, `ref_id` included. The post stores the copy the request sends; the package does not look the tag up.

Next: [getting started](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/getting-started.md), [embedded relationships](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/embedded-relationships.md), [inverse embedded relationship synchronization](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/inverse-embedded-relationship-sync.md), [referenced relationships](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/referenced-relationships.md).

#### Sync and queue setup

| | Synchronous (default) | Background (`MONGO_AUTO_SYNC_BACKGROUND_SYNC=true`) |
| --- | --- | --- |
| Who writes the copies | the `*WithSync()` call, before it returns | a queue worker running `SyncTargetJob` |
| Consistency | current when the call returns | **eventually consistent** |
| Plain `save()` / `delete()` | copies not touched | the package's Eloquent observer queues a job when references or copied fields changed |
| `destroyWithSync()` and `EmbedsOne` inverses | not cleared (3.x behaviour); cleared with `clean_embeds_one_targets=true` (Unreleased) | cleared |
| Concurrent writes of the same source | the newest state wins: target writes are conditional on the source revision (Unreleased, [concurrency](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/concurrency.md)) | same: a delayed, reordered or retried job never overwrites a newer copy nor adds back a removed one |
| Inside a transaction | copy writes join it | the job is queued at commit, dropped on rollback |
| Process crash after the source write | n/a | the owed job is lost, unless the opt-in outbox is on (Unreleased, [durable background sync](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/durable-sync.md)) |
| Requires | nothing | a running worker |

To queue the copies, set the variables and run a worker on the same connection and queue:

```dotenv
MONGO_AUTO_SYNC_BACKGROUND_SYNC=true
MONGO_AUTO_SYNC_QUEUE_CONNECTION=redis
MONGO_AUTO_SYNC_QUEUE_NAME=mongo_auto_sync
```

```bash
php artisan queue:work redis --queue=mongo_auto_sync --tries=3
```

Without `MONGO_AUTO_SYNC_QUEUE_NAME` the jobs go to the connection's default queue. Keep the worker alive with Supervisor, systemd or Horizon, run `php artisan queue:restart` after each deploy, and watch `failed_jobs`: the job carries ids only and rebuilds the copy from the stored document, so `queue:retry` is safe.

To skip the copies for one operation: `$post->updateWithSync($request, [], ['sync_targets' => false])`, `$post->destroyWithSync(false)` or `$post->withoutTargetSync(fn () => ...)`.

Guides: [synchronous vs background sync](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/sync-modes.md), [queue-backed synchronization, step by step](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/queued-denormalized-sync.md), [queue workers](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/queue-workers.md), [consistency](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/consistency.md), [transactions](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/transactions.md).

#### Real benchmarks

Embedding trades write cost for read cost, so the useful question is how much each side moves. The comparison runs in the demo application [laravel-mongodb-blog](https://github.com/offline-agency/laravel-mongodb-blog) (`php artisan blog:benchmark`) on the same blog data stored five ways: MySQL with Eloquent; MongoDB with referenced documents; MongoDB with this package, synchronous; the same with background sync; MongoDB with hand-written denormalization.

_Benchmark results pending: see [BENCHMARK.md](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/BENCHMARK.md)._

Fairness rules, environment and how to reproduce the run: [BENCHMARK.md](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/BENCHMARK.md). Figures are published only from committed result files. The package's own `mongo-sync:benchmark` command is a CRUD diagnostic for one model, not this comparison. Guidance for your own models: [docs/4.x/performance.md](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/performance.md).

#### Compatibility and limits

| Package | PHP | Laravel | `mongodb/laravel-mongodb` | `ext-mongodb` |
| --- | --- | --- | --- | --- |
| 4.1 | ^8.4 (tested: 8.4, 8.5, 8.6) | ^12.77 \| ^13.46 | ^5.12.2 | ^2.5.10 |
| 4.0 | ^8.4 (tested: 8.4, 8.5, 8.6) | 12.69+ / 13.30+ | 5.12.2+ | 2.4+ |
| 2.x / 3.x (legacy) | 7.4+ | 5.x - 8.x | `jenssegers/mongodb` | |

CI ([build-ci.yml](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/.github/workflows/build-ci.yml)) runs the suite on PHP 8.4, 8.5 and 8.6 with Laravel 12 and 13 (except PHP 8.6 with Laravel 13) on MongoDB 7.0 and 8.0, plus the lowest allowed versions, the exact `mongodb/laravel-mongodb` 5.12.2 reference and a MongoDB 8.0 replica set for transactions. Recorded runs: [docs/compatibility/test-matrix.md](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/compatibility/test-matrix.md).

Limits to know before you adopt it:

- One level of targets: copies of copies are not synchronised.
- Plain `save()` / `delete()` propagate only in background mode; raw queries never do.
- In synchronous mode, deleting or unlinking a source does not clear `EmbedsOne` inverses (unless `clean_embeds_one_targets` is on, Unreleased).
- Concurrent writes (or jobs) of the same source are not ordered; on 4.1 the last one wins (Unreleased: the newest state wins, [concurrency](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/concurrency.md)).
- No durable outbox in background mode on 4.1 (Unreleased: an opt-in transactional outbox, [durable background sync](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/durable-sync.md)); repair with `mongo-sync:analyse --fix` or `mongo-sync:sync-collection`.
- The source stores the copy the request sends; validate relationship payloads in your application ([security](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/security.md)).

Every limit with its workaround: [docs/4.x/known-limitations.md](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/known-limitations.md) and the [Known issues of the CHANGELOG](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/CHANGELOG.md).

#### Docs

The 4.x documentation lives in this repository and is versioned with the code: [documentation index](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/README.md).

- Start: [getting started](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/getting-started.md), [installation](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/installation.md), [configuration](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/configuration.md), [FAQ](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/faq.md)
- Guides by task: [inverse embedded relationship synchronization](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/inverse-embedded-relationship-sync.md), [queue-backed denormalized document synchronization](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/queued-denormalized-sync.md), [denormalized read models](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/denormalized-read-models.md), [EmbedsOne and EmbedsMany propagation](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/embedsone-embedsmany-propagation.md), [alternatives](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/alternatives.md)
- Reference: [embedded relationships](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/embedded-relationships.md), [inverse sync](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/inverse-sync.md), [referenced relationships](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/referenced-relationships.md), [sync modes](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/sync-modes.md), [multi-tenancy](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/multi-tenancy.md), [API reference](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/api-reference.md)
- Operations: [queue workers](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/queue-workers.md), [console commands](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/console-commands.md), [performance](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/performance.md), [troubleshooting](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/troubleshooting.md), [error handling](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/error-handling.md)

The external site https://docs.offlineagency.com/laravel-mongo-auto-sync/ documents **3.x only** (`jenssegers/mongodb`, Laravel 5.x - 8.x) and shows an outdated Composer name: do not use it for 4.x.

##### Console commands

| Command | What it does |
| --- | --- |
| `php artisan mongo-sync:check-config` | Validates the `$mongoRelation` declarations (types, models, target keys). |
| `php artisan mongo-sync:analyse [--fix]` | Finds references whose target does not embed the source back; `--fix` queues a `SyncTargetJob` for each. |
| `php artisan mongo-sync:sync-collection "App\Models\Post"` | Queues a `SyncTargetJob` for every document of a model, in either sync mode (it adds and rewrites copies, it does not remove them). |
| `php artisan mongo-sync:benchmark "App\Models\Post" 100 [--force]` | CRUD diagnostic: times insert, read, update and delete of temporary empty documents of a model. |
| `php artisan mongo-sync:outbox` (Unreleased) | Applies the outbox intents of [durable background sync](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/durable-sync.md). |
| `php artisan drop:collection Post [--force]` | Destroys every document of the model with `destroyWithSync()`. The argument is the model's class base name. |
| `php artisan model-doc:generate Post` | Prints a PHPDoc block for the model (argument: the class base name). |

`mongo-sync:benchmark` and `drop:collection` run only in the `local` and `testing` environments unless `--force` is passed. Details and exit codes: [docs/4.x/console-commands.md](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/console-commands.md).

Package exceptions extend `MongoAutoSyncException`: `InvalidRequestException`, `InvalidConfigurationException`, `InvalidRelationshipException`, `ModelNotFoundException` (console commands only, not Eloquent's), `SyncContextException`, `ReferencedConflictException` and `ConstrainedWriteMissedException`; Unreleased: `DurableSyncException` ([error handling](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/error-handling.md)).

#### Quality and support

```bash
composer test          # Pest, against a MongoDB server (MONGO_HOST, MONGO_PORT, MONGO_DATABASE)
composer stan          # PHPStan, level max
composer lint:check    # Pint
composer docs:check    # documentation checks
```

- CI enforces 100% line coverage, PHPStan at level max and Pint on every pull request; transaction tests run on a replica set.
- The README quickstart and the examples of the 4.x guides are executed by the test suite, and every relative documentation link is checked.
- Questions and bugs: [GitHub issues](https://github.com/offline-agency/laravel-mongo-auto-sync/issues). When something does not sync, start with `MONGO_AUTO_SYNC_LOGGING=true`, `php artisan mongo-sync:check-config` and [troubleshooting](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/troubleshooting.md).
- Contributing: [CONTRIBUTING.md](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/CONTRIBUTING.md). Demo application: [laravel-mongodb-blog](https://github.com/offline-agency/laravel-mongodb-blog).

#### Upgrade, security, license

- **Upgrade** from 3.x: [UPGRADE-4.0.md](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/UPGRADE-4.0.md), then [UPGRADE-4.1.md](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/UPGRADE-4.1.md) (summary: [migration from 3.x to 4.x](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/migration-3x-to-4x.md)). From 4.0: [UPGRADE-4.1.md](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/UPGRADE-4.1.md). Every change: [CHANGELOG.md](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/CHANGELOG.md); open proposals: [roadmap](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/compatibility/roadmap.md).
- **Security**: report vulnerabilities privately to support@offlineagency.com, not in the issue tracker. What the package validates and what it leaves to your application: [docs/4.x/security.md](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/docs/4.x/security.md).
- **License**: MIT, see [LICENSE.md](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/9be9b141c6334670fa1145327e1c9e828c9a6115/LICENSE.md).

Created by [Offline Agency](https://offlineagency.it/), a web agency in Padua, Italy; maintained by [Giacomo Fabbian](https://github.com/Giacomo92) and [all contributors](https://github.com/offline-agency/laravel-mongo-auto-sync/graphs/contributors).
:::
