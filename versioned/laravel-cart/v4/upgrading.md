---
title: Upgrading — v4 · 4.3.1
description: >-
  Upgrade to released Laravel Cart 4.x from earlier v4 or v3: requirements,
  migrations and changed guarantees.
packageVersion: 4.3.1
sourceCommit: 2b24c5737229fc96824e1341540fe2f6d1ba34ef
importedFrom: docs/v4/upgrading.md
permalink: /laravel-cart/v4/upgrading/
documentationSnapshot: true
documentationKey: v4
documentationChannel: stable
---

# Upgrading

See [UPGRADE.md](https://github.com/offline-agency/laravel-cart/blob/2b24c5737229fc96824e1341540fe2f6d1ba34ef/UPGRADE.md) for v3 -> v4 migration, positional API changes,
owner migrations and snapshots. This compatible v4 extension requires BCMath to be
installed explicitly. Repricing now changes the base and reapplies coupons; use
`update($rowId, ['price' => 20.0])` instead of editing item properties. Item coupon
allocation remains once per row. Sync variants use product/options identity; reject
duplicate identical rows before calling sync. Database mutations preserve concurrent
accepted changes; direct put remains replacement. Guest transfer requires explicit opt-in.

---

Imported from [docs/v4/upgrading.md](https://github.com/offline-agency/laravel-cart/blob/2b24c5737229fc96824e1341540fe2f6d1ba34ef/docs/v4/upgrading.md) at `2b24c5737229fc96824e1341540fe2f6d1ba34ef` (release `4.3.1`). Upstream [MIT license](https://github.com/offline-agency/laravel-cart/blob/2b24c5737229fc96824e1341540fe2f6d1ba34ef/LICENSE).
