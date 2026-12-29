---
title: Usage — v4 · 4.3.0
description: >-
  Executable Laravel Cart quick start with named arguments, repricing, row
  coupons and expected float totals.
packageVersion: 4.3.0
sourceCommit: 46d204f2d5a8fb912ec613f30c11eebaa63aa525
permalink: /laravel-cart/v4/usage/
documentationSnapshot: true
documentationKey: v4
documentationChannel: stable
---

# Usage

> **Release 4.3.0.** This guide describes the selected `4.3.0` release, pinned below. **Since 4.1.0:** built-in atomic live mutations, repricing that preserves and reapplies item coupons, and opt-in live guest-cart transfer. **Since 4.2.0:** read-only [payableTaxBreakdown()](/laravel-cart/v4/post-discount-tax/) post-discount allocation per row and VAT rate, and executable adoption recipes. **Since 4.2.1:** product lookups match the [exact string ID](/laravel-cart/v4/product-identity/), so `042` no longer finds product 42. **Since 4.3.0:** PHP 8.6 support, tested with Laravel 13 only. These guarantees must not be assumed for the earlier 4.0.3 release. See the [capability map](/laravel-cart/v4/capabilities/), [storage](/laravel-cart/v4/storage/), [money and tax](/laravel-cart/v4/money-and-tax/) and [authentication](/laravel-cart/v4/authentication/). Public amounts remain floats; legacy VAT methods still precede cart coupons, and the allocation is not fiscal certification.

Release 4.3.0 documentation: see the [capability map](/laravel-cart/v4/capabilities/) for the release
that introduced each feature.

Use trusted server catalog data for amounts. Authorize the current owner and
revalidate catalog prices, tax eligibility and availability before checkout.
Never use a browser-submitted payable price.

Import `OfflineAgency\LaravelCart\Facades\Cart` in a Laravel application;
the executable example receives the resolved `OfflineAgency\LaravelCart\Cart` service.
Import `OfflineAgency\LaravelCart\CartCoupon` for the coupon class used below.

<!-- example:quick-start:start -->

```php
$item = $cart->add(id: 1, name: 'Widget', qty: 2, price: 10.00, totalPrice: 12.20, vat: 2.20);
$cart->addItemCoupon($item->rowId, 'ROW10', 'percentage', 10.0);
$cart->update($item->rowId, ['price' => 20.00]);
// Two units at 24.40, with 2.44 discounted once per row: 46.36.
$cart->addCoupon(new CartCoupon(hash: 'welcome', code: 'WELCOME', type: 'fixed', value: 1.00));
$payable = $cart->total(); // 45.36; item tax breakdown is before this cart coupon.
```

<!-- example:quick-start:end -->

Source: [examples/quick-start.php](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/examples/quick-start.php). Executed on both drivers
by [DocumentationExamplesTest](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/tests/Feature/DocumentationExamplesTest.php).

`add()` accepts named arguments, a Buyable, an attributes array or multiple arrays.
`addBatch()` is one logical operation. `update($rowId, $quantityOrAttributesOrBuyable)`
returns an item, or null on removal. `sync()` identifies rows by product id plus
sorted options, retains distinct variants and rejects duplicate row identities.
Adding more units to an existing row retains its base prices and coupons; explicitly update to reprice.
Existing rows in sync retain their prices and receive the supplied absolute quantity.
Use explicit `update()` to refresh catalog amounts.

Resource recipe (illustrative controller fragment):

```php
return new \OfflineAgency\LaravelCart\Resources\CartResource(app('cart'));
```

Blade recipe (illustrative): render `{{ $cart->numberFormat($cart->total(), 2, '.', ',') }}`
with `cart` supplied by the controller. In Livewire, authorize and load catalog data
inside the server action, then call `add()`; derive totals again during render.
In Inertia, return a CartResource as a page prop and reload it after the server mutation.
These optional frontend stacks are not runtime dependencies.

---

Imported from [docs/v4/usage.md](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/usage.md) at `46d204f2d5a8fb912ec613f30c11eebaa63aa525` (release `4.3.0`). Upstream [MIT license](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/LICENSE) retained in the frozen import.
