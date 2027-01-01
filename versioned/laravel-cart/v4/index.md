---
title: Laravel Cart v4 — v4 · 4.3.1
description: >-
  Laravel 12/13 shopping cart for PHP 8.4 to 8.6: installation, VAT, coupons,
  persistent carts and released 4.x guarantees.
packageVersion: 4.3.1
sourceCommit: 2b24c5737229fc96824e1341540fe2f6d1ba34ef
importedFrom: docs/v4/index.md
permalink: /laravel-cart/v4/
documentationSnapshot: true
documentationKey: v4
documentationChannel: stable
---

# Laravel Cart v4

A Laravel shopping cart with VAT, item/cart coupons, session or database persistence,
resources and testing helpers. It fits applications that own their catalog and checkout.
Choose a full commerce framework when you also need inventory, orders, payments,
shipping or a redemption ledger. No production adoption or comparative performance is claimed.

- [Capabilities and release availability](/laravel-cart/v4/capabilities/), [adoption recipes](https://github.com/offline-agency/laravel-cart/blob/2b24c5737229fc96824e1341540fe2f6d1ba34ef/docs/v4/recipes/index.md)
- [Post-discount tax allocation](/laravel-cart/v4/post-discount-tax/)
- [Installation](/laravel-cart/v4/installation/) and [configuration](/laravel-cart/v4/configuration/)
- [Usage and executable example](/laravel-cart/v4/usage/), [full API reference](/laravel-cart/v4/reference/)
- [Product identity](/laravel-cart/v4/product-identity/), [server coupon/checkout policy](https://github.com/offline-agency/laravel-cart/blob/2b24c5737229fc96824e1341540fe2f6d1ba34ef/docs/v4/recipes/coupons-checkout.md)
- [Money and tax](/laravel-cart/v4/money-and-tax/), [coupons](/laravel-cart/v4/coupons/)
- [Storage and atomic mutations](/laravel-cart/v4/storage/), [authentication](/laravel-cart/v4/authentication/)
- [Testing](/laravel-cart/v4/testing/), [upgrading](/laravel-cart/v4/upgrading/), [troubleshooting](/laravel-cart/v4/troubleshooting/)
- [Read-path measurements](/laravel-cart/v4/performance/), [Redis design proposal](https://github.com/offline-agency/laravel-cart/blob/2b24c5737229fc96824e1341540fe2f6d1ba34ef/docs/proposals/redis-cart-storage.md), [Money design proposal](https://github.com/offline-agency/laravel-cart/blob/2b24c5737229fc96824e1341540fe2f6d1ba34ef/docs/proposals/exact-money.md)
- [Agent integration](/laravel-cart/v4/agents/), [dated alternatives](/laravel-cart/v4/alternatives/)

## What changed across 4.x

- **4.3.0:** PHP 8.6 support, tested with Laravel 13 only; 4.0.0 to 4.2.1 support PHP 8.4 and 8.5.
- **4.2.1:** product lookups match the [exact string ID](/laravel-cart/v4/product-identity/), so `042` no longer finds product 42.
- **4.2.0:** read-only [payableTaxBreakdown()](/laravel-cart/v4/post-discount-tax/) allocates cart-coupon discounts per row and VAT rate.
- **4.1.0:** [atomic live mutations](/laravel-cart/v4/storage/), repricing that keeps and reapplies item coupons, and opt-in [guest cart transfer](/laravel-cart/v4/authentication/).

Do not assume these guarantees on earlier releases; see the [capability map](/laravel-cart/v4/capabilities/).
Public amounts remain floats, legacy VAT methods are still calculated before cart coupons,
and the tax allocation is not a fiscal certification.

## Install and try it

Requires PHP `~8.4.0 || ~8.5.0 || ~8.6.0`, BCMath and Illuminate `^12.69.2 || ^13.32`.

```sh
composer require offline-agency/laravel-cart:4.3.1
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

[Executable example](https://github.com/offline-agency/laravel-cart/blob/2b24c5737229fc96824e1341540fe2f6d1ba34ef/examples/quick-start.php) · [Session and database assertions](https://github.com/offline-agency/laravel-cart/blob/2b24c5737229fc96824e1341540fe2f6d1ba34ef/tests/Feature/DocumentationExamplesTest.php)

## Choose a practical guide

- [Choosing Laravel Cart: fit, limitations and alternatives](/laravel-cart/v4/choosing/)
- [Product variants, wishlist and Buyable models](/laravel-cart/v4/variants-and-wishlist/)
- [Livewire and Inertia/Vue application scaffolding](/laravel-cart/v4/integrations/)
- [Authenticated API and mobile carts](/laravel-cart/v4/api-and-mobile/)
- [Redis-backed Laravel sessions versus a cart driver](/laravel-cart/v4/redis-sessions/)

## Earlier documentation

- [Historical site documentation](/laravel-cart/legacy/)
- [Archived 4.0.3 release documentation](/laravel-cart/4.0.3/)
- [Site URL migration map](/laravel-cart/url-migration/)

---

Imported from [docs/v4/index.md](https://github.com/offline-agency/laravel-cart/blob/2b24c5737229fc96824e1341540fe2f6d1ba34ef/docs/v4/index.md) at `2b24c5737229fc96824e1341540fe2f6d1ba34ef` (release `4.3.1`). Upstream [MIT license](https://github.com/offline-agency/laravel-cart/blob/2b24c5737229fc96824e1341540fe2f6d1ba34ef/LICENSE).
