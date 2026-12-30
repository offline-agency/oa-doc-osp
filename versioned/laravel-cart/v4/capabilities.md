---
title: Capability and availability map — v4 · 4.3.0
description: >-
  Which Laravel Cart release introduced each capability, with maintained
  examples, executed tests and documented limits.
packageVersion: 4.3.0
sourceCommit: 46d204f2d5a8fb912ec613f30c11eebaa63aa525
permalink: /laravel-cart/v4/capabilities/
documentationSnapshot: true
documentationKey: v4
documentationChannel: stable
---

# Capability and availability map

Release **4.3.0** adds PHP 8.6 support to the 4.2.1 lookup fix and recipes. Each row names the
release that introduced the capability. Earlier API presence is not a claim of current
PHP/Laravel support on an old package line.

| Use case | Availability | Maintained example/reference | Executed evidence / limit |
| --- | --- | --- | --- |
| Option variants, named wishlist, associated models (S06) | Core APIs verified in 3.1.5; recipe in 4.2.0 | [Variants/wishlist](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/recipes/variants-wishlist.md), [CartActions](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/examples/CartActions.php) | [Adoption service](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/tests/Feature/AdoptionRecipesTest.php), [model association](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/tests/CartItemTest.php); move is not cross-instance atomic |
| Exact string product lookups | 4.2.1 fix; int/string decimal form preserved | [Identity contract](/laravel-cart/v4/product-identity/) | [Both-driver regressions](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/tests/Regression/ProductIdentityTest.php); no row migration |
| Server customer coupon / checkout policy | Application recipe in 4.2.1 | [Policy recipe](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/recipes/coupons-checkout.md), [source](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/examples/CheckoutValidation.php) | [Executed policy](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/tests/Feature/CheckoutValidationRecipeTest.php); no reservation/redemption ledger |
| Stateless authenticated API ownership | 4.1.0 mechanism; recipe in 4.2.0, proof in 4.2.1 | [API boundaries](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/recipes/api-mobile.md) | [Real RequestGuard routes](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/tests/Feature/StatelessApiOwnershipTest.php); Sanctum token issuance not tested |
| Session/database carts and CartResource | 4.0.0 (verified tag) | [Storage](/laravel-cart/v4/storage/), [API recipe](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/recipes/api-mobile.md) | Resource/owner tests; default active Laravel auth identity |
| Coherent repricing and atomic logical mutations | 4.1.0 | [Quick start](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/examples/quick-start.php), [money](/laravel-cart/v4/money-and-tax/) | [Mutation regressions](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/tests/Regression/MutationCorrectnessTest.php); custom-driver limits remain |
| Trusted login transfer (S09) | 4.1.0, opt-in | [Authentication](/laravel-cart/v4/authentication/) | [Real login/session test](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/tests/Feature/GuestTransferTest.php); web lifecycle required |
| Read-modify-write database concurrency (S10) | 4.1.0 | [Concurrency boundaries](/laravel-cart/v4/storage/) | [Independent server processes](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/tests/Regression/ServerConcurrencyTest.php); excludes direct raw writes |
| Pre-cart-coupon VAT grouping | 4.0.0 | [Legacy reference](/laravel-cart/v4/reference/#vat-breakdown-before-cart-coupons) | Existing methods unchanged; not final payable tax |
| Post-discount row/rate allocation (S11) | 4.2.0 | [payableTaxBreakdown](/laravel-cart/v4/post-discount-tax/) | [Mixed-rate/rounding/reload/read-only tests](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/tests/Feature/PayableTaxBreakdownTest.php); no negative adjustments or fiscal certification |
| Livewire/Inertia adoption (S13) | Recipes in 4.2.0, no frontend runtime dependency | [Livewire](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/recipes/livewire.md), [Inertia/Vue](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/recipes/inertia-vue.md) | Real shared service tested; UI/controller fragments illustrative |
| Redis-backed sessions (S15) | SessionStorage shipped in 4.0.0; recipe in 4.2.0 | [Redis sessions](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/recipes/redis-sessions.md) | Real Redis session/lock probe; HTTP route blocking illustrative |
| PHP 8.6 support | 4.3.0 | [Installation](/laravel-cart/v4/installation/), [compatibility](/laravel-cart/v4/reference/#compatibility) | CI: PHP 8.6 / Laravel 13; Laravel 12 is not tested on PHP 8.6 |
| Dedicated Redis driver / independent cart TTL (S15) | **Not implemented** | [Redis proposal](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/proposals/redis-cart-storage.md) | Future real Redis/CAS/cluster tests required |
| Exact EUR/JPY/KWD Money model (S16) | **Not implemented** | [Money proposal](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/proposals/exact-money.md) | Public float API is not exact multi-currency support |
| Boost guidelines/skill | 4.1.0; allocation/recipe guidance updated in 4.2.0 | [Agent integration](/laravel-cart/v4/agents/) | Archived consumer discovery/rendering smoke test |

The supplied discovery exercise used twenty package-neutral research sessions;
its observations prioritize these improvements. It did not test competing packages
or establish universal selection probabilities. No discovery benchmark was rerun.

---

Imported from [docs/v4/capabilities.md](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/capabilities.md) at `46d204f2d5a8fb912ec613f30c11eebaa63aa525` (release `4.3.0`). Upstream [MIT license](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/LICENSE) retained in the frozen import.
