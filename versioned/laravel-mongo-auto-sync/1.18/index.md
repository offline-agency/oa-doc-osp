---
title: "Laravel MongoDB Relationships — 1.18"
description: "Archived Laravel MongoDB Relationships 1.18 (commit 81b17d6, 2021-01-21): requirements, changes since 1.17 and the README shipped with the tag."
permalink: /laravel-mongo-auto-sync/1.18/
packageVersion: "1.18"
sourceCommit: 81b17d6dc437054aba3118e6ac05eb8826b73997
documentationSnapshot: true
documentationArchive: generated-tag
---
# Laravel MongoDB Relationships 1.18

This archived page describes tag `1.18` of [offline-agency/laravel-mongo-auto-sync](https://github.com/offline-agency/laravel-mongo-auto-sync). It is generated from the repository at that tag: the manifest, the history since the previous tag and the README shipped with the release. It is not a reviewed guide; read the [current documentation](/laravel-mongo-auto-sync/) for the maintained release (v4.6.0).

## Release

| Fact | Value |
| --- | --- |
| Tag | [1.18](https://github.com/offline-agency/laravel-mongo-auto-sync/releases/tag/1.18) |
| Commit | [`81b17d6dc437054aba3118e6ac05eb8826b73997`](https://github.com/offline-agency/laravel-mongo-auto-sync/tree/81b17d6dc437054aba3118e6ac05eb8826b73997) |
| Commit date | 2021-01-21 |
| Composer package | `offline-agency/laravel-mongo-auto-sync` |
| Packagist | Version `1.18`, source reference matches this commit (checked 2026-12-29) |
| Declared license | MIT |

## Requirements

Declared in `composer.json` `require`:

- `php`: `>=7.1`
- `ext-json`: `*`
- `ext-mongodb`: `*`
- `illuminate/support`: `^5.8|^6.0`
- `illuminate/container`: `^5.8|^6.0`
- `illuminate/database`: `^5.8|^6.0`
- `illuminate/events`: `^5.8|^6.0`
- `jenssegers/mongodb`: `3.6.7`

## Changes since 1.17

[Compare 1.17...1.18 on GitHub](https://github.com/offline-agency/laravel-mongo-auto-sync/compare/1.17...1.18).

22 non-merge commits and 23 changed files.

Commits:

- `5941bc5` Apply fixes from StyleCI
- `5aa3e24` feat: add test HelperTest
- `a9fddbf` fix: MongoCollectionTest
- `a11e1c2` feat: add test coverage for abort 404 MongoCollection
- `1a7b621` refactor: remove unused comment
- `dda7e7c` fix: checkpermission Test
- `6769048` fix: missing parameter delete target object
- `bce2b98` feat: add more tests on MongoCollection
- `0d452ad` fix: MongoCollection Test
- `f0d7d57` temp fix test
- `2d00b04` Apply fixes from StyleCI
- `940101d` temp fix test
- `ce813db` fix DropCollection
- `e05a75f` remove ModelTest, refactor models, adjust spacing feat add new tests
- `080102d` feat MongoCollection Test
- `4a76837` feat fix temp
- `edcd7b2` temp fix test
- `679d8ec` temp fix test
- `244b1eb` fix: error on pull
- `9856a51` temp fix test
- `738a72e` temp fix test
- `ccaa22a` feat: add test

Changed files:

- modified `.github/workflows/build-ci.yml`
- renamed `Docker` → `Dockerfile`
- modified `README.md`
- modified `src/Extensions/MongoCollection.php`
- modified `src/Traits/MainMongoTrait.php`
- modified `src/Traits/RelationshipMongoTrait.php`
- modified `src/syncUtils.php`
- modified `tests/DropCollectionTest.php`
- added `tests/HelperTest.php`
- added `tests/MDModelTest.php`
- modified `tests/Models/Article.php`
- added `tests/Models/Category.php`
- added `tests/Models/MiniArticle.php`
- added `tests/Models/MiniCategory.php`
- added `tests/Models/MiniPermission.php`
- added `tests/Models/MiniRole.php`
- added `tests/Models/MiniUser.php`
- added `tests/Models/Permission.php`
- added `tests/Models/Role.php`
- added `tests/Models/User.php`
- added `tests/MongoCollectionTest.php`
- modified `tests/SyncTestCase.php`
- added `tests/SyncUtilsTest.php`

## README at 1.18

Shipped as [`README.md`](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/81b17d6dc437054aba3118e6ac05eb8826b73997/README.md). Headings are shifted one level, HTML markup is reduced to text and images, repository links are kept only when their target exists at this tag, and external links verified as unreachable are shown as text.

::: v-pre
### Laravel MongoDB Relationships
[![Latest Stable Version](https://poser.pugx.org/offline-agency/laravel-mongo-auto-sync/v/stable)](https://packagist.org/packages/offline-agency/laravel-mongo-auto-sync)
[![Total Downloads](https://img.shields.io/packagist/dt/offline-agency/laravel-mongo-auto-sync.svg?style=flat-square)](https://packagist.org/packages/offline-agency/laravel-mongo-auto-sync)
[![Build Status](https://img.shields.io/github/workflow/status/offline-agency/laravel-mongo-auto-sync/CI)](https://github.com/offline-agency/laravel-mongo-auto-sync/actions)
[![MIT Licensed](https://img.shields.io/badge/license-MIT-brightgreen.svg?style=flat-square)](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/81b17d6dc437054aba3118e6ac05eb8826b73997/LICENSE.md)
[![Quality Score](https://img.shields.io/scrutinizer/g/offline-agency/laravel-mongo-auto-sync.svg?style=flat-square)](https://scrutinizer-ci.com/g/offline-agency/laravel-mongo-auto-sync)

[![codecov](https://codecov.io/gh/offline-agency/laravel-mongo-auto-sync/branch/master/graph/badge.svg?token=0BHADJQYAW)](https://codecov.io/gh/offline-agency/laravel-mongo-auto-sync)

This package provides a better support for [MongoDB](https://www.mongodb.com) relationships in [Laravel](https://laravel.com/) Projects.
At low level all CRUD operations has been handled by [jenssegers/laravel-mongodb](https://github.com/jenssegers/laravel-mongodb)

#### Features
- Sync changes between collection with relationships after CRUD operations
    - EmbedsOne & EmbedsMany 
    
###### Example without our package
  
  ``` php
  //create a new Article with title "Game of Thrones" with Category "TV Series"
  //assign data to $article       
  $article->save();
  /*
  Article::class {
    'title' => 'Game of Thrones',
    'category' => Category::class {
        'name' => 'TV Series'
     }
  }
  */
  
  //Retrieve 'TV Series' category
  $category = Category::where('name', 'TV Series')->first();
  /*
    Category::class {
        'name' => 'Game of Thrones',
        'articles' => null
    }
  */ 
  ```
  
The sub document article has not been updated with the new article. So you will need some extra code to write in order to see the new article it in the category page. The number of sync depends on the number of the relationships and on the number of the entry in every single EmbedsMany relationships.
  
Total updates = ∑ (entry in all EmbedsMany relationships) + ∑ (EmbedsOne relationships)
  
As you can see the lines of extra code can rapidly increase, and you will write many redundant code.
 
###### Example with our package
  
  ``` php
  //create a new Article with title "Game of Thrones" with Category "TV Series"
  $article->storeWithSync($request);
  /*
  Article::class {
    'title' => 'Game of Thrones',
    'category' => Category::class {
        'name' => 'TV Series'
    }
  }
   */
  //Retrieve 'TV Series' category
  $category = Category::where('name', 'TV Series')->first();   
 /*
  Category::class {
    'name' => 'Game of Thrones',
    'articles' => Article::class {
        'title' => 'Game of Thrones'
    }
  }
  */ 
  ```
The sub document article has been updated with the new article, with no need of extra code :tada: 

You can see the new article on the category page because the package synchronizes the information for you by reading the Model Setup.
  
**These example can be applied for all write operations on the database.**
- Referenced sub documents [TO DO] 
- Handle sub document as Model in order to exploit Laravel ORM support during write operation (without sync feature) [TO BE TEST] 
- Handle referenced sub document as Model in order to exploit Laravel ORM support during write operation (without sync feature) [TO DO] 
- Advance cast field support

#### Use cases
- Blog: see demo [here](https://github.com/offline-agency/laravel-mongodb-blog)
- Ecommerce
- API System for mobile application o for generated static site
- Any projects that require fast read operations and (slow) write operations that can be run on background

#### Installation

```bash
composer require offlineagency/laravel-mongo-auto-sync
```

#### Documentation
You can find the documentation [here](https://docs.offlineagency.com/laravel-mongo-auto-sync/)

#### Testing

Run this command inside your project's route
``` bash
docker-compose up
```

Now run the tests with:
``` bash
composer test
```

#### Roadmap :rocket:
- Refactor target synchronization to Observer pattern, so all this operation can be run on background using [Laravel Queue System](https://laravel.com/docs/5.8/queues). This will also speed up all the operations in the collection that is primary involved in write operations.
- Command Analyse Database: This command will analyse the database in order to find some relationship error. 
Ex: An article with a category associated that is not present on the Category's sub document.
- Refactor **save()** method in order to handle CRUD operation on relationship also without sync.
- Support for [referenced relationships](https://docs.mongodb.com/manual/tutorial/model-referenced-one-to-many-relationships-between-documents/).
- Better support for all field types.
- DestroyWithSync() without delete sub documents on other collections.
- Add more tests.
- Nested relationships.
- Benchmark MongoDB vs Mysql (write and read operation).
- Fix typo errors.

#### Contributing
Please see [CONTRIBUTING](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/81b17d6dc437054aba3118e6ac05eb8826b73997/CONTRIBUTING.md) for details.

#### Security
If you discover any security-related issues, please email support@offlineagency.com instead of using the issue tracker.

#### Credits
- [Giacomo Fabbian](https://github.com/Giacomo92)

- [All Contributors](https://github.com/offline-agency/laravel-mongo-auto-sync/graphs/contributors)

#### About us
Offline Agency is a web design agency based in Padua, Italy. You'll find an overview of our projects [on our website](https://offlineagency.it/#home).

#### License
The MIT License (MIT). Please see [License File](https://github.com/offline-agency/laravel-mongo-auto-sync/blob/81b17d6dc437054aba3118e6ac05eb8826b73997/LICENSE.md) for more information.
:::
