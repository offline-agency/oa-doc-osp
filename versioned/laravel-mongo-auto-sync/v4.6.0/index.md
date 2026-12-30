---
title: Laravel MongoDB Relationships — v4.6.0
description: >-
  Keep embedded MongoDB copies in sync on Laravel 12/13 with Laravel Mongo Auto
  Sync 4.6.0, synchronously or on a queue.
gitName: laravel-mongo-auto-sync
packageVersion: v4.6.0
sourceCommit: 0ffffd2a14fa4ab572b8d64ab6a8fe3d231af49d
permalink: /laravel-mongo-auto-sync/v4.6.0/
documentationSnapshot: true
---

# Laravel MongoDB Relationships

`offline-agency/laravel-mongo-auto-sync` keeps the embedded copies of related MongoDB documents in sync. You declare a relationship and its inverse once; `storeWithSync()`, `updateWithSync()` and `destroyWithSync()` then write the document and every copy of it, in the same call or on a Laravel queue. It extends [mongodb/laravel-mongodb](https://github.com/mongodb/laravel-mongodb): your models stay Eloquent models and your reads stay plain queries.

This guide describes [v4.6.0](https://github.com/offline-agency/laravel-mongo-auto-sync/releases/tag/v4.6.0), checked against its [released source](https://github.com/offline-agency/laravel-mongo-auto-sync/tree/0ffffd2a14fa4ab572b8d64ab6a8fe3d231af49d) and its [Packagist distribution](https://packagist.org/packages/offline-agency/laravel-mongo-auto-sync) on 29 December 2026.

::: warning Still on 3.x?
Version 3.1.1 uses `jenssegers/mongodb` and Laravel 5 to 8. Read the [3.1.1 guide](/laravel-mongo-auto-sync/3.1.1/), then [upgrade from 3.x](#upgrade-from-3-x): the driver, the PHP version and several behaviors change.
:::

## Installation

### Prerequisites

You need a MongoDB server, the [MongoDB PHP extension](https://www.php.net/manual/en/mongodb.installation.php) and a Laravel application. Transactions and the durable outbox also need a replica set or a sharded cluster.

### Package version compatibility

| Dependency | Requirement in 4.6.0 |
| --- | --- |
| PHP | `^8.4` |
| Extensions | `ext-json`, `ext-mongodb` `^2.5.10` |
| `laravel/framework` | `^12.77` or `^13.46` |
| `mongodb/laravel-mongodb` | `^5.12.2` |
| `nunomaduro/termwind` | `^2.3` |

Version 4.0.0 accepted older minimums (`ext-mongodb` `^2.4`, Laravel `^12.69` or `^13.30`); 4.1.0 raised them.

### PHP version compatibility

The [release CI](https://github.com/offline-agency/laravel-mongo-auto-sync/actions/runs/49764291461) passed on these combinations, each with MongoDB 7.0 and 8.0:

| PHP | Laravel 12 | Laravel 13 |
| --- | --- | --- |
| 8.4 | Tested | Tested |
| 8.5 | Tested | Tested |
| 8.6 | Tested | Not tested |

A separate job covers transactions on a MongoDB 8.0 replica set.

```bash
composer require offline-agency/laravel-mongo-auto-sync:^4.6
```

Laravel discovers the service provider. Publishing the configuration is optional:

```bash
php artisan vendor:publish --provider="OfflineAgency\MongoAutoSync\MongoAutoSyncServiceProvider" --tag="config"
```

## Features

- Inverse copies for `EmbedsMany` and `EmbedsOne`, limited to the fields you list in a mini model.
- Synchronous writes by default, or a queued `SyncTargetJob` per relationship.
- Referenced children (`HasOne`, `HasMany`) written through their parent, with ownership checks.
- Console commands that validate the configuration, find broken copies and repair them.

<a id="example-without-our-package"></a>
Without the package, renaming a post means finding and rewriting its copy in every tag, in each controller, job and import that writes. The driver's own `embedsMany()` stores the copy but does not link it to the original document.

<a id="example-with-our-package"></a>
With the package, the same rename is one call: `Post::findOrFail($id)->updateWithSync($request)`.

| Available since | What it adds |
| --- | --- |
| 4.0.0 | Laravel 12/13 and `mongodb/laravel-mongodb` 5, background sync, `HasOne`/`HasMany`, the `mongo-sync:*` commands |
| 4.1.0 | Model events fired once per call; global scopes of the target model applied to target writes |
| 4.2.0 | Protection against stale writes; `clean_embeds_one_targets` |
| 4.3.0 | Durable outbox: `durable_sync` and `mongo-sync:outbox` |
| 4.4.0 | Growth limits; deep analysis, dry run, scope options and JSON output for `mongo-sync:analyse` |
| 4.5.0 | `mongo-sync:watch` for writes made outside the package |
| 4.6.0 | Experimental nested targets, off by default |

## Use cases

The package fits read-heavy pages, such as catalogs, blogs and dashboards, where one document should hold everything a page needs. Each write does more work in exchange.

Choose something else when:

- most writes bypass Laravel;
- a relationship grows without bound or a copied field changes constantly: a reference and a query cost less;
- the copy must never change, such as an order line: declare it with `has-target => false`.

### Before starting

Configure a connection named `mongodb` in `config/database.php`; package models use it by default.

```php
'connections' => [
    'mongodb' => [
        'driver' => 'mongodb',
        'dsn' => env('MONGODB_URI', 'mongodb://127.0.0.1:27017'),
        'database' => env('MONGODB_DATABASE', 'mongo_sync_example'),
    ],
],
```

The two environment names are your application's choice. Use a development database for the examples below.

## Model setup

In this example a post embeds a copy of its tags, and each tag embeds a copy of its posts. Create four files in `app/Models`.

`Tag.php`:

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

`Post.php`:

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

`MiniTag.php`:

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

`MiniPost.php`:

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

Check the declarations before you write data:

```bash
php artisan mongo-sync:check-config
```

The command reports missing or invalid relationship keys. It does not check that the `tags()` and `posts()` methods exist.

### Fields

Each key of `$items` is a field read from the request; its value is an array of options. The options do not validate input: validate and authorize the request in your application first.

#### Field types

| Option | Default | Effect |
| --- | --- | --- |
| `is-ml` | `false` | Multi-language field, stored as a map of locales |
| `is-md` | `false` | Date string stored as a MongoDB `UTCDateTime`; an empty value stores `null` |
| `is-editable` | `true` | When `false`, only `storeWithSync()` writes the field |
| `is-carbon-date` | `false` | On a mini model: the copied value is stored as `UTCDateTime` |
| `is-array` | `false` | On a mini model: the copied value must be an array; `null` becomes `[]` |

<a id="array-is-array"></a>
`is-array` and `is-carbon-date` apply to mini models only.

<a id="date"></a>
Use `is-md` for a date on the document itself and `is-carbon-date` for its copy.

<a id="multi-language-is-ml"></a>
An `is-ml` value is stored under the current locale and merged with the locales already stored. The package does not translate text.

<a id="editable-is-editable"></a>
A field that is not editable must still be present in a full update request, and targets receive its stored value.

<a id="default"></a>
<a id="boolean"></a>
<a id="double"></a>
<a id="geojson-objects"></a>
<a id="int"></a>
<a id="slug"></a>
<a id="string"></a>
<a id="default-value"></a>
With no option, the value is stored as the request sends it. There are no options for booleans, numbers, strings, slugs, GeoJSON or default values: prepare those in your application.

### Relationship

| Key | Meaning |
| --- | --- |
| `type` | `EmbedsMany`, `EmbedsOne`, `HasMany` or `HasOne` |
| `model` | The mini model embedded in this document, or the child model of a referenced relationship |
| `has-target` | `true` by default; `false` stores a copy with no inverse |
| `modelTarget` | The model of the target documents |
| `methodOnTarget` | The inverse relationship on the target |
| `modelOnTarget` | The mini model of this document stored on the target |
| `typeOnTarget` | `EmbedsMany` by default, or `EmbedsOne` |

Every relationship also needs a method of the same name that returns `embedsMany()` or `embedsOne()`.

`HasOne` and `HasMany` write separate child documents. They need a `foreignKey` and a matching relation method. Children missing from a `HasMany` payload are **deleted**, so read [referenced relationships](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/0ffffd2a14fa4ab572b8d64ab6a8fe3d231af49d/docs/4.x/referenced-relationships.md) before using them.

## Operations

### Store

<a id="usage"></a>
Pass a request that contains every item and every relationship of the model. An empty relationship is `null`, `""` or `"[]"`.

```php
use App\Models\Post;
use App\Models\Tag;
use Illuminate\Http\Request;

$tag = (new Tag)->storeWithSync(new Request([
    'name' => 'Laravel',
    'slug' => 'laravel',
    'posts' => null,
]));
```

#### Store relationships

A relationship is a JSON **string** that holds a list of objects, also for `EmbedsOne`. Each object carries every field of the mini model, `ref_id` included.

```php
$post = (new Post)->storeWithSync(new Request([
    'title' => 'Hello MongoDB',
    'body' => 'First post',
    'tags' => json_encode([
        ['ref_id' => $tag->id, 'name' => $tag->name, 'slug' => $tag->slug],
    ]),
]));
```

The tag now holds a copy of the post, with no extra code:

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

The post stores the tag name that the request sends; the package does not read it from the tag. When the client is not trusted, build the payload on the server as shown above.

Both write methods share one signature:

```php
storeWithSync(Request $request, array $additionalData = [], array $options = [], array $target_additional_data = [])
```

`$additionalData` is merged into the request and wins over it. `$options` accepts `request_type`, `sync_targets` and `transaction`.

### Update

<a id="usage-2"></a>
<a id="field"></a>
A full update also contains every item and every relationship. Otherwise the package throws `InvalidRequestException` before it writes anything.

#### Update a relationships

Send the new list to add or remove targets. An empty list removes the post from all its tags:

```php
$post = $post->updateWithSync(new Request([
    'title' => 'Hello again',
    'body' => 'First post',
    'tags' => '[]',
]));
```

#### Update with partial request

Use a partial request when a form sends only some fields. Missing fields and relationships keep their stored value, and the targets still receive the updated copy:

```php
$post = $post->updateWithSync(
    new Request(['title' => 'Hello again']),
    [],
    ['request_type' => 'partial']
);
```

### Destroy

<a id="usage-3"></a>
`destroyWithSync()` deletes the document and removes its copies from `EmbedsMany` targets:

```php
$post->destroyWithSync();
```

In synchronous mode, a copy held by an `EmbedsOne` target stays there unless you set `clean_embeds_one_targets` to `true`.

To write a document without touching its targets, use `$post->withoutTargetSync(fn () => ...)`, or pass `['sync_targets' => false]` to a write method.

## Synchronous and background sync

| | Synchronous (default) | Background |
| --- | --- | --- |
| Who writes the copies | The call, before it returns | A queue worker |
| Consistency | Current when the call returns | Eventual |
| Plain `save()` and `delete()` | Copies are not updated | A job is queued when copied fields change |
| `EmbedsOne` copies after a delete | Kept, unless `clean_embeds_one_targets` is on | Removed |

To move the copies to a queue, set these variables and run a worker on the same connection and queue:

```dotenv
MONGO_AUTO_SYNC_BACKGROUND_SYNC=true
MONGO_AUTO_SYNC_QUEUE_CONNECTION=redis
MONGO_AUTO_SYNC_QUEUE_NAME=mongo_auto_sync
```

```bash
php artisan queue:work redis --queue=mongo_auto_sync --tries=3
```

Pass `--tries`: the job sets no retry count of its own. It reloads the stored document each time, so retrying a failed job is safe.

If the process stops between the write and the queue push, that job is lost. On a replica set, the [durable outbox](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/0ffffd2a14fa4ab572b8d64ab6a8fe3d231af49d/docs/4.x/durable-sync.md) closes this gap: run `mongo-sync:outbox --setup` once, keep `mongo-sync:outbox` running, then set `MONGO_AUTO_SYNC_DURABLE_SYNC=outbox`.

## Configuration

| Key | Environment variable | Default |
| --- | --- | --- |
| `use_background_sync` | `MONGO_AUTO_SYNC_BACKGROUND_SYNC` | `false` |
| `queue_connection` | `MONGO_AUTO_SYNC_QUEUE_CONNECTION` | Application default |
| `queue_name` | `MONGO_AUTO_SYNC_QUEUE_NAME` | Connection default |
| `missing_relationships` | `MONGO_AUTO_SYNC_MISSING_RELATIONSHIPS` | `throw`; `keep` keeps the stored relationship |
| `clean_embeds_one_targets` | `MONGO_AUTO_SYNC_CLEAN_EMBEDS_ONE_TARGETS` | `false` |
| `durable_sync` | `MONGO_AUTO_SYNC_DURABLE_SYNC` | `false`; `outbox` needs a replica set |
| `limits.*` | None | `null`, unlimited |
| `change_streams.*` | None | No models watched |
| `nested_targets.enabled` | `MONGO_AUTO_SYNC_NESTED_TARGETS` | `false`, experimental |
| `logging` | `MONGO_AUTO_SYNC_LOGGING` | `false` |
| `context_resolver` | None | `null`; set a class for tenant databases |
| `model_path`, `model_namespace`, `other_models` | None | Where the commands look for models |

MongoDB rejects documents over 16 MiB. If a target can collect many copies, set `limits` so that the package refuses the write before it starts; see the [operations runbook](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/0ffffd2a14fa4ab572b8d64ab6a8fe3d231af49d/docs/4.x/operations.md#growth-limits).

Nested targets are experimental and outside the package's semantic versioning promise: they can change in a minor release.

## Utilities

| Command | Purpose |
| --- | --- |
| `mongo-sync:check-config` | Validates the relationship declarations |
| `mongo-sync:analyse` | Finds missing or conflicting copies |
| `mongo-sync:sync-collection "App\Models\Post"` | Queues a job that rewrites the copies of every document |
| `mongo-sync:outbox` | Applies the intents of the durable outbox |
| `mongo-sync:watch` | Syncs writes made outside the package, from a change stream |
| `mongo-sync:benchmark "App\Models\Post"` | Times basic operations on temporary documents |

<a id="check-db-consistency"></a>
Check consistency and preview the repairs before you run them:

```bash
php artisan mongo-sync:analyse --deep
php artisan mongo-sync:analyse --deep --fix --dry-run
php artisan mongo-sync:analyse --deep --fix
```

`--deep` also finds stale, duplicate and orphan copies. `--fix` queues jobs, so it needs a running worker; add `--remove-orphans` to delete orphan copies too. The command exits with `1` when it finds a problem, and `--format=json` prints a report for CI.

#### Generate model documentation

```bash
php artisan model-doc:generate Post
```

The command prints a PHPDoc block built from `$items` and `$mongoRelation`. It does not edit the model.

#### Drop collection

::: danger This deletes data
`php artisan drop:collection Post` runs `destroyWithSync()` on every document of the model, and changes the related targets. Outside the `local` and `testing` environments it needs `--force`.
:::

## Upgrade from 3.x

1. Drain the queue first: 4.x cannot read jobs queued by 3.x.
2. Move to PHP 8.4, Laravel 12 or 13 and `ext-mongodb` 2.5.10.
3. Replace `Jenssegers\Mongodb\...` with `MongoDB\Laravel\...`, `protected $collection` with `protected $table`, and `DB::collection()` with `DB::table()`.
4. Copy the application helpers you still use, such as `getBySlug()` or `hasPermission()`, from the [extracted methods file](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/0ffffd2a14fa4ab572b8d64ab6a8fe3d231af49d/docs/upgrade/extracted_methods.php). The package no longer includes them.
5. Send every relationship in full requests. `"0"`, `"false"` and invalid JSON now throw `InvalidRequestException`.
6. Move any logic that relied on model events of the **target** documents: target writes no longer fire them.
7. Run `mongo-sync:check-config` and `mongo-sync:analyse`, then your own test suite.

Read the [4.0](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/0ffffd2a14fa4ab572b8d64ab6a8fe3d231af49d/UPGRADE-4.0.md), [4.1](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/0ffffd2a14fa4ab572b8d64ab6a8fe3d231af49d/UPGRADE-4.1.md) and [4.2](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/0ffffd2a14fa4ab572b8d64ab6a8fe3d231af49d/UPGRADE-4.2.md) upgrade guides for every change. Version 4.2 adds bookkeeping fields (`_sync_revision`, `_sync_epoch`, `_sync_refs`) and needs no migration; drain the queue before rolling back from it.

## Limits

- A write is not atomic across documents unless you pass `['transaction' => true]`, which needs a replica set or a sharded cluster. Without it, an error can leave some targets updated.
- Raw queries and other services do not update the copies. `mongo-sync:watch` covers them on a replica set. In 4.6.0 this command needs the PHP `pcntl` extension: without it, it stops with `Undefined constant SIGTERM`.
- Copies inside copies are not synchronized, except through the experimental nested targets.
- A target outside the global scopes of its model is never written.

::: tip Reading the upstream documentation at v4.6.0
Some repository pages still mark features released in 4.2.0 to 4.6.0 as “Unreleased”, and `known-limitations.md` still describes 4.1. The table under [Features](#features) gives the tag in which each one shipped.
:::

<a id="roadmap"></a>
The [changelog](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/0ffffd2a14fa4ab572b8d64ab6a8fe3d231af49d/CHANGELOG.md) records changes and known issues.

## Verification

On 29 December 2026 the PHP examples in [Model setup](#model-setup) and [Operations](#operations) ran against a real MongoDB 8.0 server, with PHP 8.4, Laravel 13.49 and `mongodb/laravel-mongodb` 5.13.1. The package's own test suite passed on the same setup: 1,228 tests passed and 69 were skipped, because the server was not a replica set. Transactions, the strict outbox and real change streams were therefore not run here; the release CI covers them.

## Questions & issues

Use [GitHub issues](https://github.com/offline-agency/laravel-mongo-auto-sync/issues) for questions and bugs. Report security issues privately to support@offlineagency.com.

## About us

[Offline Agency](https://offlineagency.it) maintains the package with its [contributors](https://github.com/offline-agency/laravel-mongo-auto-sync/graphs/contributors), under the [MIT license](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/0ffffd2a14fa4ab572b8d64ab6a8fe3d231af49d/LICENSE.md).
