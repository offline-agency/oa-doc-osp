---
title: Laravel Cart v4 — v4 · 4.3.0
description: >-
  Laravel 12/13 shopping cart for PHP 8.4 to 8.6: installation, VAT, coupons,
  persistent carts and released 4.x guarantees.
packageVersion: 4.3.0
sourceCommit: 46d204f2d5a8fb912ec613f30c11eebaa63aa525
permalink: /laravel-cart/v4/
documentationSnapshot: true
documentationKey: v4
documentationChannel: stable
---

# Laravel Cart v4

> **Release 4.3.0.** This guide describes the selected `4.3.0` release, pinned below. **Since 4.1.0:** built-in atomic live mutations, repricing that preserves and reapplies item coupons, and opt-in live guest-cart transfer. **Since 4.2.0:** read-only [payableTaxBreakdown()](/laravel-cart/v4/post-discount-tax/) post-discount allocation per row and VAT rate, and executable adoption recipes. **Since 4.2.1:** product lookups match the [exact string ID](/laravel-cart/v4/product-identity/), so `042` no longer finds product 42. **Since 4.3.0:** PHP 8.6 support, tested with Laravel 13 only. These guarantees must not be assumed for the earlier 4.0.3 release. See the [capability map](/laravel-cart/v4/capabilities/), [storage](/laravel-cart/v4/storage/), [money and tax](/laravel-cart/v4/money-and-tax/) and [authentication](/laravel-cart/v4/authentication/). Public amounts remain floats; legacy VAT methods still precede cart coupons, and the allocation is not fiscal certification.

A Laravel shopping cart with VAT, item/cart coupons, session or database persistence,
resources and testing helpers. It fits applications that own their catalog and checkout.
Choose a full commerce framework when you also need inventory, orders, payments,
shipping or a redemption ledger. No production adoption or comparative performance is claimed.

- [Capabilities and release availability](/laravel-cart/v4/capabilities/), [adoption recipes](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/recipes/index.md)
- [Post-discount tax allocation](/laravel-cart/v4/post-discount-tax/)
- [Installation](/laravel-cart/v4/installation/) and [configuration](/laravel-cart/v4/configuration/)
- [Usage and executable example](/laravel-cart/v4/usage/), [full API reference](/laravel-cart/v4/reference/)
- [Product identity](/laravel-cart/v4/product-identity/), [server coupon/checkout policy](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/recipes/coupons-checkout.md)
- [Money and tax](/laravel-cart/v4/money-and-tax/), [coupons](/laravel-cart/v4/coupons/)
- [Storage and atomic mutations](/laravel-cart/v4/storage/), [authentication](/laravel-cart/v4/authentication/)
- [Testing](/laravel-cart/v4/testing/), [upgrading](/laravel-cart/v4/upgrading/), [troubleshooting](/laravel-cart/v4/troubleshooting/)
- [Read-path measurements](/laravel-cart/v4/performance/), [Redis design proposal](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/proposals/redis-cart-storage.md), [Money design proposal](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/proposals/exact-money.md)
- [Agent integration](/laravel-cart/v4/agents/), [dated alternatives](/laravel-cart/v4/alternatives/)

PHP 8.6 support ships in 4.3.0; 4.0.0 to 4.2.1 support PHP 8.4 and 8.5.
See the capability map for per-feature availability.


- [Historical site documentation](/laravel-cart/legacy/)
- [Archived 4.0.3 release documentation](/laravel-cart/4.0.3/)
- [Site URL migration map](/laravel-cart/url-migration/)


## Install and try it

Requires PHP `~8.4.0 || ~8.5.0 || ~8.6.0`, BCMath and Illuminate `^12.69.2 || ^13.32`.

```sh
composer require offline-agency/laravel-cart:4.3.0
```

In a configured Laravel application, use an isolated demo instance with synthetic trusted catalog values. The snippet below is extracted from the released executable example; its two-driver test verifies the expected total.

```php
use OfflineAgency\LaravelCart\CartCoupon;

$cart = app('cart')->instance('documentation-example');
$cart->destroy(); // Reset only this isolated demo instance.
$item = $cart->add(id: 1, name: 'Widget', qty: 2, price: 10.00, totalPrice: 12.20, vat: 2.20);
$cart->addItemCoupon($item->rowId, 'ROW10', 'percentage', 10.0);
$cart->update($item->rowId, ['price' => 20.00]);
// Two units at 24.40, with 2.44 discounted once per row: 46.36.
$cart->addCoupon(new CartCoupon(hash: 'welcome', code: 'WELCOME', type: 'fixed', value: 1.00));
$payable = $cart->total(); // 45.36; item tax breakdown is before this cart coupon.
```

[Executable example](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/examples/quick-start.php) · [Session and database assertions](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/tests/Feature/DocumentationExamplesTest.php)

## Choose a practical guide

- [Choosing Laravel Cart: fit, limitations and alternatives](/laravel-cart/v4/choosing/)
- [Product variants, wishlist and Buyable models](/laravel-cart/v4/variants-and-wishlist/)
- [Livewire and Inertia/Vue application scaffolding](/laravel-cart/v4/integrations/)
- [Authenticated API and mobile carts](/laravel-cart/v4/api-and-mobile/)
- [Redis-backed Laravel sessions versus a cart driver](/laravel-cart/v4/redis-sessions/)

---

Imported from [docs/v4/index.md](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/index.md) at `46d204f2d5a8fb912ec613f30c11eebaa63aa525` (release `4.3.0`). Upstream [MIT license](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/LICENSE) retained in the frozen import.
