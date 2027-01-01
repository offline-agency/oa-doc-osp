---
packageVersion: "4.3.1"
sourceCommit: 2b24c5737229fc96824e1341540fe2f6d1ba34ef
---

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

- [Choosing Laravel Cart: fit, limitations and alternatives](/laravel-cart/choosing/)
- [Product variants, wishlist and Buyable models](/laravel-cart/variants-and-wishlist/)
- [Livewire and Inertia/Vue application scaffolding](/laravel-cart/integrations/)
- [Authenticated API and mobile carts](/laravel-cart/api-and-mobile/)
- [Redis-backed Laravel sessions versus a cart driver](/laravel-cart/redis-sessions/)

## Earlier documentation

- [Historical site documentation](/laravel-cart/legacy/)
- [Archived 4.0.3 release documentation](/laravel-cart/4.0.3/)
- [Site URL migration map](/laravel-cart/url-migration/)
