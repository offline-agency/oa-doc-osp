---
title: "Laravel Cart v4 — 4.2.1"
description: "Archived Laravel Cart v4 4.2.1 (commit 5f431bf, 2026-12-24): requirements, changes since 4.2.0 and the README shipped with the tag."
permalink: /laravel-cart/4.2.1/
packageVersion: "4.2.1"
sourceCommit: 5f431bf707fac9c45bdcca6ef59f46814779a582
documentationSnapshot: true
documentationArchive: generated-tag
---
# Laravel Cart v4 4.2.1

This archived page describes tag `4.2.1` of [offline-agency/laravel-cart](https://github.com/offline-agency/laravel-cart). It is generated from the repository at that tag: the manifest, the history since the previous tag and the README shipped with the release. It is not a reviewed guide; read the [current documentation](/laravel-cart/) for the maintained release (4.3.0).

## Release

| Fact | Value |
| --- | --- |
| Tag | [4.2.1](https://github.com/offline-agency/laravel-cart/releases/tag/4.2.1) |
| Commit | [`5f431bf707fac9c45bdcca6ef59f46814779a582`](https://github.com/offline-agency/laravel-cart/tree/5f431bf707fac9c45bdcca6ef59f46814779a582) |
| Commit date | 2026-12-24 |
| Composer package | `offline-agency/laravel-cart` |
| Packagist | Version `4.2.1`, source reference matches this commit (checked 2026-12-29) |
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

## Changes since 4.2.0

[Compare 4.2.0...4.2.1 on GitHub](https://github.com/offline-agency/laravel-cart/compare/4.2.0...4.2.1).

2 non-merge commits and 38 changed files.

Commits:

- `10f88af` feat: add executable checkout policies and integration evidence
- `9d2dbac` fix: preserve exact product identity in cart lookups

Changed files:

- modified `.github/workflows/ci.yml`
- modified `AGENTS.md`
- modified `CHANGELOG.md`
- modified `CONTRIBUTING.md`
- modified `LARASTAN.md`
- modified `README.md`
- modified `UPGRADE.md`
- added `benchmarks/cart-read.php`
- added `benchmarks/results/2026-10-16-php85-array-session.json`
- modified `composer.json`
- added `docs/proposals/exact-money.md`
- added `docs/proposals/redis-cart-storage.md`
- modified `docs/v4/alternatives.md`
- modified `docs/v4/capabilities.md`
- modified `docs/v4/coupons.md`
- modified `docs/v4/index.md`
- added `docs/v4/performance.md`
- added `docs/v4/product-identity.md`
- modified `docs/v4/recipes/api-mobile.md`
- added `docs/v4/recipes/coupons-checkout.md`
- modified `docs/v4/recipes/index.md`
- modified `docs/v4/recipes/variants-wishlist.md`
- modified `docs/v4/testing.md`
- modified `docs/website-handoff.md`
- added `examples/CheckoutValidation.php`
- modified `phpstan.neon`
- modified `resources/boost/guidelines/core.blade.php`
- modified `resources/boost/skills/laravel-cart-development/SKILL.md`
- modified `scripts/consumer-smoke.mjs`
- modified `scripts/docs.mjs`
- added `scripts/test/benchmark.test.mjs`
- modified `scripts/test/docs.test.mjs`
- modified `src/Cart.php`
- modified `src/CartItem.php`
- added `tests/Feature/CheckoutValidationRecipeTest.php`
- added `tests/Feature/StatelessApiOwnershipTest.php`
- added `tests/Fixtures/IdentityLookupModel.php`
- added `tests/Regression/ProductIdentityTest.php`

## README at 4.2.1

Shipped as [`README.md`](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/README.md). Headings are shifted one level, HTML markup is reduced to text and images, repository links are kept only when their target exists at this tag, and external links verified as unreachable are shown as text.

::: v-pre
### Laravel Cart

[![Latest stable release](https://img.shields.io/packagist/v/offline-agency/laravel-cart?label=stable)](https://packagist.org/packages/offline-agency/laravel-cart)
[![Total downloads](https://img.shields.io/packagist/dt/offline-agency/laravel-cart)](https://packagist.org/packages/offline-agency/laravel-cart/stats)
[![CI (main)](https://github.com/offline-agency/laravel-cart/actions/workflows/ci.yml/badge.svg?branch=main&event=push)](https://github.com/offline-agency/laravel-cart/actions/workflows/ci.yml?query=branch%3Amain)
[![Code coverage (main)](https://codecov.io/gh/offline-agency/laravel-cart/branch/main/graph/badge.svg)](https://app.codecov.io/gh/offline-agency/laravel-cart/tree/main)

[![PHP 8.4 and 8.5](https://img.shields.io/badge/PHP-8.4%20%7C%208.5-777BB4?logo=php&logoColor=white)](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/composer.json)
[![Laravel 12 and 13](https://img.shields.io/badge/Laravel-12%20%7C%2013-FF2D20?logo=laravel&logoColor=white)](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/composer.json)
[![PHPStan level max](https://img.shields.io/badge/PHPStan-level%20max-2563EB)](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/LARASTAN.md)
[![MIT license](https://img.shields.io/packagist/l/offline-agency/laravel-cart)](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/LICENSE)

A Laravel shopping cart with VAT, row/cart coupons, session or database persistence,
API resources and testing helpers. Useful when your application owns its catalog and
checkout. For inventory, payments, shipping and order management, evaluate a full commerce framework.

Requires **PHP 8.4/8.5**, **BCMath** and **Laravel components ^12.69.2 or ^13.32**.
Latest published tag verified 16 October 2026: **4.1.0**. This development branch
adds **unreleased** tax allocation and recipe examples; see the
[capability/availability map](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/docs/v4/capabilities.md). No next version is assigned.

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

See the [maintained v4 docs](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/docs/v4/index.md), [executable quick start](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/examples/quick-start.php),
[full reference](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/docs/v4/reference.md), [upgrade guide](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/UPGRADE.md) and [contributing](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/CONTRIBUTING.md).
The external documentation site is pending alignment with these sources.

Find practical [variants/wishlist, Livewire, Inertia, API and Redis-session recipes](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/docs/v4/recipes/index.md).

Item coupons apply once per row. The additive, unreleased
[payableTaxBreakdown()](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/docs/v4/post-discount-tax.md) allocates cart discounts into VAT;
legacy vatBreakdown() stays before cart coupons. Built-in live mutations stage changes and database operations lock the complete
read/modify/write boundary; [storage guarantees and custom-driver limits](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/docs/v4/storage.md)
explain their scope. [Guest transfer](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/docs/v4/authentication.md) is explicitly enabled;
legacy saved snapshots remain a separate mechanism.

#### Capabilities and proof

| Requirement | Availability | Executed source / boundary |
| --- | --- | --- |
| VAT, coupons and session/database persistence | 4.1.0 | [Quick start](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/examples/quick-start.php), [mutation regressions](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/tests/Regression/MutationCorrectnessTest.php) |
| Trusted login transfer and database concurrency | 4.1.0, transfer opt-in | [Login](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/tests/Feature/GuestTransferTest.php), [independent processes](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/tests/Regression/ServerConcurrencyTest.php) |
| String product keys, variants and wishlist | Lookup fix/recipe unreleased | [Identity tests](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/tests/Regression/ProductIdentityTest.php), [recipe](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/docs/v4/recipes/variants-wishlist.md) |
| Post-cart-discount VAT allocation | Unreleased, additive | [Executed allocation](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/examples/payable-tax.php), [mixed-rate tests](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/tests/Feature/PayableTaxBreakdownTest.php) |
| Livewire, Inertia and authenticated API integration | Recipes unreleased | [Shared server service](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/examples/CartActions.php), [stateless ownership test](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/tests/Feature/StatelessApiOwnershipTest.php); UI fragments illustrative |
| Customer coupon and checkout revalidation | Recipe unreleased | [Executed server policy](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/examples/CheckoutValidation.php), [recipe](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/docs/v4/recipes/coupons-checkout.md); no redemption ledger |

[Redis sessions](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/docs/v4/recipes/redis-sessions.md) use Laravel session storage;
a dedicated Redis cart driver and an exact currency-aware Money API remain
[proposals](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/docs/proposals/redis-cart-storage.md). See the
[measured read-path protocol](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/docs/v4/performance.md) for a reproducible local harness,
not a comparison with other packages.

#### Reference links

[Installation and publish tags](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/docs/v4/installation.md)

[Configuration](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/docs/v4/configuration.md)

[Usage](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/docs/v4/usage.md) · [Coupons](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/docs/v4/coupons.md) · [Storage](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/docs/v4/storage.md)

#### Credits and license

Maintained by Offline Agency. Original package credits and contributors are preserved
in the [expanded reference](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/docs/v4/reference.md). Released under the [MIT license](https://github.com/offline-agency/laravel-cart/blob/5f431bf707fac9c45bdcca6ef59f46814779a582/LICENSE).
:::
