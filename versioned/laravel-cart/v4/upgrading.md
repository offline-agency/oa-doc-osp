---
title: Upgrading — v4 · 4.3.0
description: >-
  Upgrade to released Laravel Cart 4.x from earlier v4 or v3: requirements,
  migrations and changed guarantees.
packageVersion: 4.3.0
sourceCommit: 46d204f2d5a8fb912ec613f30c11eebaa63aa525
permalink: /laravel-cart/v4/upgrading/
documentationSnapshot: true
documentationKey: v4
documentationChannel: stable
---

# Upgrading

> **Release 4.3.0.** This guide describes the selected `4.3.0` release, pinned below. **Since 4.1.0:** built-in atomic live mutations, repricing that preserves and reapplies item coupons, and opt-in live guest-cart transfer. **Since 4.2.0:** read-only [payableTaxBreakdown()](/laravel-cart/v4/post-discount-tax/) post-discount allocation per row and VAT rate, and executable adoption recipes. **Since 4.2.1:** product lookups match the [exact string ID](/laravel-cart/v4/product-identity/), so `042` no longer finds product 42. **Since 4.3.0:** PHP 8.6 support, tested with Laravel 13 only. These guarantees must not be assumed for the earlier 4.0.3 release. See the [capability map](/laravel-cart/v4/capabilities/), [storage](/laravel-cart/v4/storage/), [money and tax](/laravel-cart/v4/money-and-tax/) and [authentication](/laravel-cart/v4/authentication/). Public amounts remain floats; legacy VAT methods still precede cart coupons, and the allocation is not fiscal certification.

See [UPGRADE.md](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/UPGRADE.md) for v3 -> v4 migration, positional API changes,
owner migrations and snapshots. This compatible v4 extension requires BCMath to be
installed explicitly. Repricing now changes the base and reapplies coupons; use
`update($rowId, ['price' => 20.0])` instead of editing item properties. Item coupon
allocation remains once per row. Sync variants use product/options identity; reject
duplicate identical rows before calling sync. Database mutations preserve concurrent
accepted changes; direct put remains replacement. Guest transfer requires explicit opt-in.

---

Imported from [docs/v4/upgrading.md](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/docs/v4/upgrading.md) at `46d204f2d5a8fb912ec613f30c11eebaa63aa525` (release `4.3.0`). Upstream [MIT license](https://github.com/offline-agency/laravel-cart/blob/46d204f2d5a8fb912ec613f30c11eebaa63aa525/LICENSE) retained in the frozen import.
