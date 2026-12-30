---
title: Installation — v4 · 4.3.0
description: >-
  Exact PHP, BCMath and Laravel requirements, Composer installation and separate
  config/live-cart/snapshot publishing commands.
packageVersion: 4.3.0
sourceCommit: 46d204f2d5a8fb912ec613f30c11eebaa63aa525
permalink: /laravel-cart/v4/installation/
documentationSnapshot: true
documentationKey: v4
documentationChannel: stable
---

# Installation

Release 4.3.0 documentation: see the [capability map](/laravel-cart/v4/capabilities/) for the release
that introduced each feature.

Requirements: PHP `~8.4.0 || ~8.5.0 || ~8.6.0`, BCMath (`ext-bcmath`), and the declared
Illuminate components `^12.69.2 || ^13.32`. PHP 8.3 is excluded by package policy,
not an upstream EOL claim. PHP prereleases are excluded. Composer checks extensions
before runtime: install your OS PHP BCMath package (for example `php8.4-bcmath`)
or enable `bcmath` in your PHP image and verify `php --ri bcmath`.

```sh
composer require offline-agency/laravel-cart:4.3.0
php artisan vendor:publish --provider="OfflineAgency\LaravelCart\CartServiceProvider" --tag=config
```

Provider and facade discovery are automatic. Default live storage is session;
no package tables are needed for this driver. For live database carts:

```sh
php artisan vendor:publish --provider="OfflineAgency\LaravelCart\CartServiceProvider" --tag=cart-database-migrations
php artisan migrate
```

For a custom database connection, run migrations with `php artisan migrate --database=your_connection`
(the configured table names/owner schema are read by the migrations).
Set `cart.storage.driver` to `database`. Explicit `store()`/`restore()` snapshots
use a separate `cart` table: publish tag `migrations` for a fresh install, or
`cart-legacy-column-migrations` for existing v3 snapshot tables. Never run both
create migrations on an already-created snapshot table. Translations use
`laravel-cart-lang`. Configure owner types and table names before publishing/running migrations.

---

Imported from [docs/v4/installation.md](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/installation.md) at `46d204f2d5a8fb912ec613f30c11eebaa63aa525` (release `4.3.0`). Upstream [MIT license](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/LICENSE) retained in the frozen import.
