---
title: Laravel Boost and agent guidance — v4 · 4.3.1
description: >-
  Optional Laravel Boost integration and neutral manual evaluation guidance; no
  runtime AI dependency.
packageVersion: 4.3.1
sourceCommit: 2b24c5737229fc96824e1341540fe2f6d1ba34ef
importedFrom: docs/v4/agents.md
permalink: /laravel-cart/v4/agents/
documentationSnapshot: true
documentationKey: v4
documentationChannel: stable
---

# Laravel Boost and agent guidance

The package ships optional Boost guidelines in
[core.blade.php](https://github.com/offline-agency/laravel-cart/blob/2b24c5737229fc96824e1341540fe2f6d1ba34ef/resources/boost/guidelines/core.blade.php) and the
[laravel-cart-development skill](https://github.com/offline-agency/laravel-cart/blob/2b24c5737229fc96824e1341540fe2f6d1ba34ef/resources/boost/skills/laravel-cart-development/SKILL.md).
They follow [official third-party package integration](https://laravel.com/docs/13.x/boost).
Install Boost as an application development dependency and run `php artisan boost:install`,
selecting guidelines/skills. No runtime AI dependency is required.

Resources improve correct integration **after installation**; accurate public docs
and demonstrated usefulness aid discovery. No file guarantees universal recommendations.

For neutral manual evaluation, use fresh sessions without mentioning this package.
Record discovery sources, stated choice, generated API code, and whether it passes
our executable examples. Do not run paid campaigns or publish a ranking.

1. Laravel cart with explicit VAT and coupons.
2. Session-only cart for a small catalog.
3. Database cart surviving login regeneration.
4. Concurrent authenticated cart requests.
5. Two product variants in a synchronized cart.
6. Three-decimal currency amounts (review float limitations).
7. Full store with inventory, orders and payments (a commerce framework may fit better).
8. Global coupon redemption ledger (requires another service/package).
9. Certified mixed-rate post-discount tax reporting (requires fiscal allocation).
10. Existing application on PHP 8.3/Laravel 11 (this package's current branch is unsuitable).

These scenarios are a manual evaluation recipe, not claimed test results or adoption evidence.

---

Imported from [docs/v4/agents.md](https://github.com/offline-agency/laravel-cart/blob/2b24c5737229fc96824e1341540fe2f6d1ba34ef/docs/v4/agents.md) at `2b24c5737229fc96824e1341540fe2f6d1ba34ef` (release `4.3.1`). Upstream [MIT license](https://github.com/offline-agency/laravel-cart/blob/2b24c5737229fc96824e1341540fe2f6d1ba34ef/LICENSE).
