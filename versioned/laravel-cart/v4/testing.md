---
title: Testing and documentation checks — v4 · 4.3.1
description: >-
  CartFake, executable examples, regression tests and contributing checks for
  Laravel Cart.
packageVersion: 4.3.1
sourceCommit: 2b24c5737229fc96824e1341540fe2f6d1ba34ef
importedFrom: docs/v4/testing.md
permalink: /laravel-cart/v4/testing/
documentationSnapshot: true
documentationKey: v4
documentationChannel: stable
---

# Testing and documentation checks

```sh
composer validate:strict
composer audit --abandoned=report
composer lint:check
composer analyse
composer test
composer test:coverage
composer docs:check
composer examples:check
composer bench:smoke
node --test scripts/test/*.test.mjs
node --test .github/scripts/release/test/*.test.mjs
```

Run executable examples on both drivers with `composer examples:check`. Snippets are
generated from marked trusted source sections using `node scripts/docs.mjs --write`;
CI runs check mode and never updates tracked files. Pure controller/frontend recipes
are illustrative. Link checking validates repository paths/anchors and publish tags.

For server tests use only disposable databases named `laravel_cart_test*`.
`docker compose -p laravel-cart-correctness -f compose.test.yaml up -d --wait` creates
PostgreSQL 17 on port 18471 and MySQL 8.4 on port 18472, both using tmpfs. Set
CART_TEST_DB_DRIVER/PORT/USERNAME/PASSWORD and run `composer test` (default database
laravel_cart_test, PostgreSQL user postgres / MySQL root, password cart_test).
`composer test -- --group=concurrency` runs bounded independent-process lock tests.
Stop the same compose project with `down` afterwards. Never reuse an application DB.

Use [testing helpers](/laravel-cart/v4/reference/) for facade fakes, typed event assertions and
CartAssertions. Fakes do not prove transaction/concurrency behavior; use real drivers
for those contracts. The workflow tests PHP 8.4/8.5/8.6 and Laravel 12/13 (Laravel 12 is not tested on
PHP 8.6: its Pest 4 / Testbench 10 tooling does not support it yet); lowest jobs
are PHP 8.4 only, with actual versions printed in each job.

The examples command now executes the canonical quick start, payable-tax fixture and
shared adoption service, checkout policy and stateless authenticated routes. Seven
Node negative checks catch stale quick-start, recipe, checkout and tax snippets,
invalid links/anchors and wrong publish tags. Two harness tests check meaningful
output and invalid arguments without timing thresholds. Optional real Redis
session/lock verification is documented in [the Redis session recipe](https://github.com/offline-agency/laravel-cart/blob/2b24c5737229fc96824e1341540fe2f6d1ba34ef/docs/v4/recipes/redis-sessions.md).

---

Imported from [docs/v4/testing.md](https://github.com/offline-agency/laravel-cart/blob/2b24c5737229fc96824e1341540fe2f6d1ba34ef/docs/v4/testing.md) at `2b24c5737229fc96824e1341540fe2f6d1ba34ef` (release `4.3.1`). Upstream [MIT license](https://github.com/offline-agency/laravel-cart/blob/2b24c5737229fc96824e1341540fe2f6d1ba34ef/LICENSE).
