---
title: Coupons — v4 · 4.3.1
description: >-
  Once-per-row item discounts and ordered cart coupons: eligibility, caps and
  redemption limits.
packageVersion: 4.3.1
sourceCommit: 2b24c5737229fc96824e1341540fe2f6d1ba34ef
importedFrom: docs/v4/coupons.md
permalink: /laravel-cart/v4/coupons/
documentationSnapshot: true
documentationKey: v4
documentationChannel: stable
---

# Coupons

Use `addItemCoupon($rowId, $code, 'fixed'|'percentage', $value)` for a row;
`detachCoupon()` restores its current base. A repeated code on the same row throws
CouponAlreadyAppliedException; detach it before replacing its definition. Repricing retains and reapplies coupons.
Row percentages use original gross, in insertion order. Fixed row discounts are
historically not capped; consuming applications must bound their promotions.

Use `addCoupon(new CartCoupon(hash: 'welcome', code: 'WELCOME', type: 'fixed', value: 5.0))`
for a cart coupon. Percentages run first (stable insertion order), then fixed
amounts, each against remaining gross, capped at that remaining amount.
The returned discount string follows configured decimals and rounding.
Types must be fixed/percentage, values finite and non-negative, percentages <=100.
`usageLimit` is metadata: there is no global redemption accounting/enforcement.
Expiry/minimum are validated on attachment; call `syncCoupons()` before checkout
to remove coupons no longer eligible. Cart changes do not automatically revoke them.

`listCoupons()`, `hasCartCoupon()`, `removeCartCoupon()` are the cart API.
`coupons()`/`removeCoupon()` refer to row coupons. Legacy APIs remain documented
in the [reference](/laravel-cart/v4/reference/). Legacy negative global discount rows remain valid;
getCoupons() represents their amount as a fixed CartCoupon with isGlobal=true, while
coupons() retains the legacy row metadata. See [tax limitations](/laravel-cart/v4/money-and-tax/).

For an executed server-catalog/customer-policy integration, use the
[coupon and checkout revalidation recipe](https://github.com/offline-agency/laravel-cart/blob/2b24c5737229fc96824e1341540fe2f6d1ba34ef/docs/v4/recipes/coupons-checkout.md).

---

Imported from [docs/v4/coupons.md](https://github.com/offline-agency/laravel-cart/blob/2b24c5737229fc96824e1341540fe2f6d1ba34ef/docs/v4/coupons.md) at `2b24c5737229fc96824e1341540fe2f6d1ba34ef` (release `4.3.1`). Upstream [MIT license](https://github.com/offline-agency/laravel-cart/blob/2b24c5737229fc96824e1341540fe2f6d1ba34ef/LICENSE).
