---
title: "Laravel Cart v4 — 4.2.0"
description: "Archived Laravel Cart v4 4.2.0 (commit e24c589, 2026-10-19): requirements, changes since 4.1.0 and the README shipped with the tag."
permalink: /laravel-cart/4.2.0/
packageVersion: "4.2.0"
sourceCommit: e24c589d4ea02ae571c5c441a2e4886b3d9f2fd2
documentationSnapshot: true
documentationArchive: generated-tag
---
# Laravel Cart v4 4.2.0

This archived page describes tag `4.2.0` of [offline-agency/laravel-cart](https://github.com/offline-agency/laravel-cart). It is generated from the repository at that tag: the manifest, the history since the previous tag and the README shipped with the release. It is not a reviewed guide; read the [current documentation](/laravel-cart/) for the maintained release (4.3.1).

## Release

| Fact | Value |
| --- | --- |
| Tag | [4.2.0](https://github.com/offline-agency/laravel-cart/releases/tag/4.2.0) |
| Commit | [`e24c589d4ea02ae571c5c441a2e4886b3d9f2fd2`](https://github.com/offline-agency/laravel-cart/tree/e24c589d4ea02ae571c5c441a2e4886b3d9f2fd2) |
| Commit date | 2026-10-19 |
| Composer package | `offline-agency/laravel-cart` |
| Packagist | Version `4.2.0`, source reference matches this commit (checked 2026-12-29) |
| Declared license | MIT |

## Requirements

Declared in `composer.json` `require`:

- `php`: `~8.4.0 || ~8.5.0`
- `ext-bcmath`: `*`
- `illuminate/auth`: `^12.69.2 || ^13.32`
- `illuminate/console`: `^12.69.2 || ^13.32`
- `illuminate/contracts`: `^12.69.2 || ^13.32`
- `illuminate/database`: `^12.69.2 || ^13.32`
- `illuminate/events`: `^12.69.2 || ^13.32`
- `illuminate/http`: `^12.69.2 || ^13.32`
- `illuminate/session`: `^12.69.2 || ^13.32`
- `illuminate/support`: `^12.69.2 || ^13.32`
- `nesbot/carbon`: `^3.8`
- `nunomaduro/termwind`: `^2.3`

## Changes since 4.1.0

[Compare 4.1.0...4.2.0 on GitHub](https://github.com/offline-agency/laravel-cart/compare/4.1.0...4.2.0).

5 non-merge commits and 39 changed files.

Commits:

- `2e8f960` docs: remove design proposals and stale references
- `ceac707` docs: mark PR 50 features as released in 4.1.0
- `00ad55a` docs: improve README compatibility and quality badges
- `c26b2d8` docs: add executable adoption recipes and release availability
- `8fa0973` feat: add read-only payable tax allocation after cart discounts

Changed files:

- modified `AGENTS.md`
- modified `CHANGELOG.md`
- modified `README.md`
- modified `UPGRADE.md`
- modified `composer.json`
- modified `docs/v4/authentication.md`
- added `docs/v4/capabilities.md`
- modified `docs/v4/index.md`
- modified `docs/v4/installation.md`
- modified `docs/v4/money-and-tax.md`
- added `docs/v4/post-discount-tax.md`
- added `docs/v4/recipes/api-mobile.md`
- added `docs/v4/recipes/index.md`
- added `docs/v4/recipes/inertia-vue.md`
- added `docs/v4/recipes/livewire.md`
- added `docs/v4/recipes/redis-sessions.md`
- added `docs/v4/recipes/variants-wishlist.md`
- modified `docs/v4/reference.md`
- modified `docs/v4/storage.md`
- modified `docs/v4/testing.md`
- modified `docs/v4/troubleshooting.md`
- modified `docs/v4/usage.md`
- added `docs/website-handoff.md`
- added `examples/CartActions.php`
- added `examples/RedisSessionExample.php`
- added `examples/payable-tax.php`
- modified `resources/boost/guidelines/core.blade.php`
- modified `resources/boost/skills/laravel-cart-development/SKILL.md`
- modified `scripts/consumer-smoke.mjs`
- modified `scripts/docs.mjs`
- modified `scripts/test/docs.test.mjs`
- modified `src/Cart.php`
- added `src/Exceptions/TaxAllocationException.php`
- modified `src/Facades/Cart.php`
- added `src/Support/TaxAllocator.php`
- added `src/TaxBreakdown.php`
- added `tests/Feature/AdoptionRecipesTest.php`
- modified `tests/Feature/DocumentationExamplesTest.php`
- added `tests/Feature/PayableTaxBreakdownTest.php`

## README at 4.2.0

Shipped as [`README.md`](https://github.com/offline-agency/laravel-cart/blob/e24c589d4ea02ae571c5c441a2e4886b3d9f2fd2/README.md). Headings are shifted one level, HTML markup is reduced to text and images, repository links are kept only when their target exists at this tag, and external links verified as unreachable are shown as text.

::: v-pre
### Laravel Cart

[![Latest stable release](https://img.shields.io/packagist/v/offline-agency/laravel-cart?label=stable)](https://packagist.org/packages/offline-agency/laravel-cart)
[![Total downloads](https://img.shields.io/packagist/dt/offline-agency/laravel-cart)](https://packagist.org/packages/offline-agency/laravel-cart/stats)
[![CI (main)](https://github.com/offline-agency/laravel-cart/actions/workflows/ci.yml/badge.svg?branch=main&event=push)](https://github.com/offline-agency/laravel-cart/actions/workflows/ci.yml?query=branch%3Amain)
[![Code coverage (main)](https://codecov.io/gh/offline-agency/laravel-cart/branch/main/graph/badge.svg)](https://app.codecov.io/gh/offline-agency/laravel-cart/tree/main)

[![PHP 8.4 and 8.5](https://img.shields.io/badge/PHP-8.4%20%7C%208.5-777BB4?logo=php&logoColor=white)](https://github.com/offline-agency/laravel-cart/blob/e24c589d4ea02ae571c5c441a2e4886b3d9f2fd2/composer.json)
[![Laravel 12 and 13](https://img.shields.io/badge/Laravel-12%20%7C%2013-FF2D20?logo=laravel&logoColor=white)](https://github.com/offline-agency/laravel-cart/blob/e24c589d4ea02ae571c5c441a2e4886b3d9f2fd2/composer.json)
[![PHPStan level max](https://img.shields.io/badge/PHPStan-level%20max-2563EB)](https://github.com/offline-agency/laravel-cart/blob/e24c589d4ea02ae571c5c441a2e4886b3d9f2fd2/LARASTAN.md)
[![MIT license](https://img.shields.io/packagist/l/offline-agency/laravel-cart)](https://github.com/offline-agency/laravel-cart/blob/e24c589d4ea02ae571c5c441a2e4886b3d9f2fd2/LICENSE)

A Laravel shopping cart with VAT, row/cart coupons, session or database persistence,
API resources and testing helpers. Useful when your application owns its catalog and
checkout. For inventory, payments, shipping and order management, evaluate a full commerce framework.

Requires **PHP 8.4/8.5**, **BCMath** and **Laravel components ^12.69.2 or ^13.32**.
Latest published tag verified 16 October 2026: **4.1.0**. This development branch
adds **unreleased** tax allocation and recipe examples; see the
[capability/availability map](https://github.com/offline-agency/laravel-cart/blob/e24c589d4ea02ae571c5c441a2e4886b3d9f2fd2/docs/v4/capabilities.md). No next version is assigned.

Composer enforces the exact requirements; PHP prereleases and Laravel 10/11 are excluded.

```sh
composer require offline-agency/laravel-cart
```

```php
use OfflineAgency\LaravelCart\Facades\Cart;

// Prices come from your trusted catalog, never from browser payable amounts.
$item = Cart::add(id: 1, name: 'Widget', qty: 2, price: 10.00, totalPrice: 12.20, vat: 2.20);
Cart::update($item->rowId, ['price' => 20.00]);
Cart::total(); // 48.80
```

See the [maintained v4 docs](https://github.com/offline-agency/laravel-cart/blob/e24c589d4ea02ae571c5c441a2e4886b3d9f2fd2/docs/v4/index.md), [executable quick start](https://github.com/offline-agency/laravel-cart/blob/e24c589d4ea02ae571c5c441a2e4886b3d9f2fd2/examples/quick-start.php),
[full reference](https://github.com/offline-agency/laravel-cart/blob/e24c589d4ea02ae571c5c441a2e4886b3d9f2fd2/docs/v4/reference.md), [upgrade guide](https://github.com/offline-agency/laravel-cart/blob/e24c589d4ea02ae571c5c441a2e4886b3d9f2fd2/UPGRADE.md) and [contributing](https://github.com/offline-agency/laravel-cart/blob/e24c589d4ea02ae571c5c441a2e4886b3d9f2fd2/CONTRIBUTING.md).
The external documentation site is pending alignment with these sources.

Find practical [variants/wishlist, Livewire, Inertia, API and Redis-session recipes](https://github.com/offline-agency/laravel-cart/blob/e24c589d4ea02ae571c5c441a2e4886b3d9f2fd2/docs/v4/recipes/index.md).

Item coupons apply once per row. The additive, unreleased
[payableTaxBreakdown()](https://github.com/offline-agency/laravel-cart/blob/e24c589d4ea02ae571c5c441a2e4886b3d9f2fd2/docs/v4/post-discount-tax.md) allocates cart discounts into VAT;
legacy vatBreakdown() stays before cart coupons. Built-in live mutations stage changes and database operations lock the complete
read/modify/write boundary; [storage guarantees and custom-driver limits](https://github.com/offline-agency/laravel-cart/blob/e24c589d4ea02ae571c5c441a2e4886b3d9f2fd2/docs/v4/storage.md)
explain their scope. [Guest transfer](https://github.com/offline-agency/laravel-cart/blob/e24c589d4ea02ae571c5c441a2e4886b3d9f2fd2/docs/v4/authentication.md) is explicitly enabled;
legacy saved snapshots remain a separate mechanism.

#### Reference links

[Installation and publish tags](https://github.com/offline-agency/laravel-cart/blob/e24c589d4ea02ae571c5c441a2e4886b3d9f2fd2/docs/v4/installation.md)

[Configuration](https://github.com/offline-agency/laravel-cart/blob/e24c589d4ea02ae571c5c441a2e4886b3d9f2fd2/docs/v4/configuration.md)

[Usage](https://github.com/offline-agency/laravel-cart/blob/e24c589d4ea02ae571c5c441a2e4886b3d9f2fd2/docs/v4/usage.md) · [Coupons](https://github.com/offline-agency/laravel-cart/blob/e24c589d4ea02ae571c5c441a2e4886b3d9f2fd2/docs/v4/coupons.md) · [Storage](https://github.com/offline-agency/laravel-cart/blob/e24c589d4ea02ae571c5c441a2e4886b3d9f2fd2/docs/v4/storage.md)

#### Credits and license

Maintained by Offline Agency. Original package credits and contributors are preserved
in the [expanded reference](https://github.com/offline-agency/laravel-cart/blob/e24c589d4ea02ae571c5c441a2e4886b3d9f2fd2/docs/v4/reference.md). Released under the [MIT license](https://github.com/offline-agency/laravel-cart/blob/e24c589d4ea02ae571c5c441a2e4886b3d9f2fd2/LICENSE).
:::
