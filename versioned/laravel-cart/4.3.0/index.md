---
title: "Laravel Cart v4 — 4.3.0"
description: "Archived Laravel Cart v4 4.3.0 (commit 46d204f, 2026-12-24): requirements, changes since 4.2.1 and the README shipped with the tag."
permalink: /laravel-cart/4.3.0/
packageVersion: "4.3.0"
sourceCommit: 46d204f2d5a8fb912ec613f30c11eebaa63aa525
documentationSnapshot: true
documentationArchive: generated-tag
---
# Laravel Cart v4 4.3.0

This archived page describes tag `4.3.0` of [offline-agency/laravel-cart](https://github.com/offline-agency/laravel-cart). It is generated from the repository at that tag: the manifest, the history since the previous tag and the README shipped with the release. It is not a reviewed guide; read the [current documentation](/laravel-cart/) for the maintained release (4.3.1).

## Release

| Fact | Value |
| --- | --- |
| Tag | [4.3.0](https://github.com/offline-agency/laravel-cart/releases/tag/4.3.0) |
| Commit | [`46d204f2d5a8fb912ec613f30c11eebaa63aa525`](https://github.com/offline-agency/laravel-cart/tree/46d204f2d5a8fb912ec613f30c11eebaa63aa525) |
| Commit date | 2026-12-24 |
| Composer package | `offline-agency/laravel-cart` |
| Packagist | Version `4.3.0`, source reference matches this commit (checked 2027-01-01) |
| Declared license | MIT |

## Requirements

Declared in `composer.json` `require`:

- `php`: `~8.4.0 || ~8.5.0 || ~8.6.0`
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

## Changes since 4.2.1

[Compare 4.2.1...4.3.0 on GitHub](https://github.com/offline-agency/laravel-cart/compare/4.2.1...4.3.0).

15 non-merge commits and 32 changed files.

Commits:

- `e3de9fe` chore(release): waive CI for PR #52 and label its changes 4.2.1
- `d3e4db8` docs: update upgrade memory
- `ebe7976` docs: state PHP 8.6 support as shipping in 4.3.0
- `e9360e8` chore(release): prepare 4.3.0 without a release date
- `4203494` docs: update upgrade memory
- `74056fb` chore(release): prepare 4.3.0
- `a75e84b` docs: refresh README badges and compatibility table
- `8cc4ce2` docs: split documentation by major version
- `c0d28af` chore(qa): span PHP 8.4 to 8.6 in PHPStan
- `1620acb` docs: update upgrade memory
- `428cc15` docs: update upgrade memory
- `e2c709c` docs: document PHP 8.6 support
- `1b96f7e` ci: add PHP 8.6 to the test matrix
- `974a850` fix(cart): pass plain decimal strings to BCMath
- `0af0f6c` chore(php): support PHP 8.6

Changed files:

- modified `.github/release-config.json`
- modified `.github/workflows/ci.yml`
- modified `AGENTS.md`
- modified `CHANGELOG.md`
- modified `CONTRIBUTING.md`
- modified `LARASTAN.md`
- modified `README.md`
- modified `UPGRADE.md`
- modified `composer.json`
- modified `docs/README.md`
- added `docs/memory-upgrade.md`
- modified `docs/v4/capabilities.md`
- modified `docs/v4/index.md`
- modified `docs/v4/installation.md`
- modified `docs/v4/money-and-tax.md`
- modified `docs/v4/post-discount-tax.md`
- modified `docs/v4/product-identity.md`
- modified `docs/v4/recipes/api-mobile.md`
- modified `docs/v4/recipes/coupons-checkout.md`
- modified `docs/v4/recipes/index.md`
- modified `docs/v4/recipes/inertia-vue.md`
- modified `docs/v4/recipes/livewire.md`
- modified `docs/v4/recipes/redis-sessions.md`
- modified `docs/v4/recipes/variants-wishlist.md`
- modified `docs/v4/reference.md`
- modified `docs/v4/testing.md`
- modified `docs/v4/troubleshooting.md`
- modified `phpstan.neon`
- modified `resources/boost/guidelines/core.blade.php`
- modified `resources/boost/skills/laravel-cart-development/SKILL.md`
- modified `src/Cart.php`
- modified `src/Console/CartMigrateDriverCommand.php`

## README at 4.3.0

Shipped as [`README.md`](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/README.md). Headings are shifted one level, HTML markup is reduced to text and images, repository links are kept only when their target exists at this tag, and external links verified as unreachable are shown as text.

::: v-pre
### Laravel Cart

[![Latest Release](https://img.shields.io/github/v/release/offline-agency/laravel-cart?sort=semver)](https://github.com/offline-agency/laravel-cart/releases)
[![Packagist Version](https://img.shields.io/packagist/v/offline-agency/laravel-cart)](https://packagist.org/packages/offline-agency/laravel-cart)
[![Total Downloads](https://img.shields.io/packagist/dt/offline-agency/laravel-cart)](https://packagist.org/packages/offline-agency/laravel-cart)
[![PHP Version](https://img.shields.io/packagist/dependency-v/offline-agency/laravel-cart/php)](https://packagist.org/packages/offline-agency/laravel-cart)
[![Tests](https://github.com/offline-agency/laravel-cart/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/offline-agency/laravel-cart/actions/workflows/ci.yml)
[![License](https://img.shields.io/github/license/offline-agency/laravel-cart)](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/LICENSE)
[![Code coverage (main)](https://codecov.io/gh/offline-agency/laravel-cart/branch/main/graph/badge.svg)](https://app.codecov.io/gh/offline-agency/laravel-cart/tree/main)
[![Laravel 12 and 13](https://img.shields.io/badge/Laravel-12%20%7C%2013-FF2D20?logo=laravel&logoColor=white)](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/composer.json)
[![PHPStan level max](https://img.shields.io/badge/PHPStan-level%20max-2563EB)](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/LARASTAN.md)

A Laravel shopping cart with VAT, row/cart coupons, session or database persistence,
API resources and testing helpers. Useful when your application owns its catalog and
checkout. For inventory, payments, shipping and order management, evaluate a full commerce framework.

Requires **PHP 8.4/8.5/8.6**, **BCMath** and **Laravel components ^12.69.2 or ^13.32**.
PHP 8.6 support ships in **4.3.0**; see the
[capability/availability map](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/capabilities.md) and the [changelog](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/CHANGELOG.md).

Composer enforces the exact requirements; PHP prereleases and Laravel 10/11 are excluded.

#### Compatibility

| Version | PHP | Laravel (`illuminate/*`) |
|---|---|---|
| 4.3.0 | `~8.4.0 \|\| ~8.5.0 \|\| ~8.6.0` | `^12.69.2 \|\| ^13.32` (Laravel 12 not tested on PHP 8.6) |
| 4.0.0 to 4.2.1 | `~8.4.0 \|\| ~8.5.0` | `^12.69.2 \|\| ^13.32` |
| 3.x (3.2.0) | `^8.4` | `^10.0 \|\| ^11.0 \|\| ^12.0 \|\| ^13.0` |
| 2.x (2.0.2) | `>=7.3` | `^5.8 \|\| ^6.0` |
| 1.x (1.0.4) | `>=7.3` | `^5.8 \|\| ^6.0` |

Documentation: [version index](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/README.md) and the current [v4 documentation](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/index.md).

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

See the [maintained v4 docs](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/index.md), [executable quick start](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/examples/quick-start.php),
[full reference](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/reference.md), [upgrade guide](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/UPGRADE.md) and [contributing](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/CONTRIBUTING.md).
The external documentation site is pending alignment with these sources.

Find practical [variants/wishlist, Livewire, Inertia, API and Redis-session recipes](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/recipes/index.md).

Item coupons apply once per row. The additive
[payableTaxBreakdown()](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/post-discount-tax.md) allocates cart discounts into VAT;
legacy vatBreakdown() stays before cart coupons. Built-in live mutations stage changes and database operations lock the complete
read/modify/write boundary; [storage guarantees and custom-driver limits](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/storage.md)
explain their scope. [Guest transfer](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/authentication.md) is explicitly enabled;
legacy saved snapshots remain a separate mechanism.

#### Capabilities and proof

| Requirement | Availability | Executed source / boundary |
| --- | --- | --- |
| VAT, coupons and session/database persistence | 4.1.0 | [Quick start](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/examples/quick-start.php), [mutation regressions](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/tests/Regression/MutationCorrectnessTest.php) |
| Trusted login transfer and database concurrency | 4.1.0, transfer opt-in | [Login](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/tests/Feature/GuestTransferTest.php), [independent processes](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/tests/Regression/ServerConcurrencyTest.php) |
| String product keys, variants and wishlist | Recipe in 4.2.0; lookup fix in 4.2.1 | [Identity tests](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/tests/Regression/ProductIdentityTest.php), [recipe](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/recipes/variants-wishlist.md) |
| Post-cart-discount VAT allocation | 4.2.0, additive | [Executed allocation](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/examples/payable-tax.php), [mixed-rate tests](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/tests/Feature/PayableTaxBreakdownTest.php) |
| Livewire, Inertia and authenticated API integration | Recipes in 4.2.0; ownership test in 4.2.1 | [Shared server service](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/examples/CartActions.php), [stateless ownership test](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/tests/Feature/StatelessApiOwnershipTest.php); UI fragments illustrative |
| Customer coupon and checkout revalidation | Recipe in 4.2.1 | [Executed server policy](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/examples/CheckoutValidation.php), [recipe](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/recipes/coupons-checkout.md); no redemption ledger |

[Redis sessions](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/recipes/redis-sessions.md) use Laravel session storage;
a dedicated Redis cart driver and an exact currency-aware Money API remain
[proposals](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/proposals/redis-cart-storage.md). See the
[measured read-path protocol](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/performance.md) for a reproducible local harness,
not a comparison with other packages.

#### Reference links

[Installation and publish tags](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/installation.md)

[Configuration](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/configuration.md)

[Usage](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/usage.md) · [Coupons](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/coupons.md) · [Storage](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/storage.md)

#### Credits and license

Maintained by Offline Agency. Original package credits and contributors are preserved
in the [expanded reference](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/reference.md). Released under the [MIT license](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/LICENSE).
:::
