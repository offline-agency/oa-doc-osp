---
title: Laravel MapServer — v0.0 · v0.0.8
description: >-
  Render maps, serve WMS and WFS, and inspect mapfile layers from Laravel with
  MapServer 8.4 and its PHP MapScript extension.
gitName: laravel-mapserver
packageVersion: v0.0.8
sourceCommit: 1c2fe3e6588379d9f170340130607420ee494bff
permalink: /laravel-mapserver/v0.0/
documentationSnapshot: true
documentationKey: v0.0
documentationChannel: stable
---

# Laravel MapServer

Use [MapServer](https://mapserver.org) from Laravel: render a mapfile to an image, read and toggle its layers, and expose WMS and WFS endpoints. The package wraps MapServer's PHP MapScript extension with Laravel services. An optional JSON API and Filament 5 plugin are included.

This guide describes [release v0.0.8](https://github.com/offline-agency/laravel-mapserver/releases/tag/v0.0.8), available on [Packagist](https://packagist.org/packages/offline-agency/laravel-mapserver), checked on 30 December 2026. It is a pre-1.0 package: pin the version and read the release notes before updating.

::: warning Before you expose the endpoints
The WMS, WFS and JSON API routes are off by default and have **no authentication** when you turn them on. See [Protect the routes](#protect-the-routes).
:::

## Requirements

| | Version |
| --- | --- |
| PHP | `^8.5`, non-thread-safe build |
| Laravel | 12 or 13 |
| MapServer | 8.4, with `php_mapscriptng.so` built for the PHP you run |
| Filament | 5, only for the plugin |

Run it with PHP-FPM. The WMS and WFS handlers use MapServer buffers that are global to the process, so upstream rules out Swoole, Octane and FrankenPHP.

## Installation

### 1. Install MapScript

Composer does not install the extension. The quickest way to get a working environment is the Docker image in the package repository, which compiles MapServer 8.4.0 for PHP 8.5:

```bash
git clone --branch v0.0.8 --depth 1 https://github.com/offline-agency/laravel-mapserver.git
cd laravel-mapserver
docker build -t laravel-mapserver .
docker run --rm laravel-mapserver php -m | grep mapscript
```

The last command prints `mapscript`. For Ubuntu, Debian, macOS and PHP 8.6, follow the upstream [MapScript setup guide](https://github.com/offline-agency/laravel-mapserver/blob/1c2fe3e6588379d9f170340130607420ee494bff/docs/mapscript-setup.md). PHP 8.6 needs a development version of SWIG.

### 2. Install the package

```bash
composer require offline-agency/laravel-mapserver:0.0.8
php artisan mapserver:install
```

The installer publishes `config/mapserver.php`, creates the temporary directory and tells you whether MapScript is loaded. Without the extension the application still boots, but map calls throw `ExtensionNotLoadedException`.

### 3. Create a mapfile

Save this as `storage/maps/guide.map`. It draws one area without external data:

```txt
MAP
  NAME "guide"
  STATUS ON
  SIZE 800 400
  UNITS DD
  EXTENT -180 -90 180 90
  IMAGECOLOR 255 255 255

  PROJECTION
    "init=epsg:4326"
  END

  WEB
    METADATA
      "ows_title" "Guide maps"
      "ows_srs" "EPSG:4326 EPSG:3857"
      "ows_enable_request" "*"
      "wms_onlineresource" "http://localhost/mapserver/wms"
      "wfs_onlineresource" "http://localhost/mapserver/wfs"
      "wms_allow_getmap_without_styles" "true"
    END
  END

  LAYER
    NAME "area"
    TYPE POLYGON
    STATUS ON
    EXTENT -90 -45 90 45
    PROJECTION
      "init=epsg:4326"
    END
    METADATA
      "ows_title" "Sample area"
      "gml_include_items" "all"
    END
    FEATURE
      POINTS -90 -45 -90 45 90 45 90 -45 -90 -45 END
    END
    CLASS
      NAME "Area"
      STYLE
        COLOR 34 112 107
      END
    END
  END
END
```

Keep the `wms_allow_getmap_without_styles` line: [WMS clients need it](#getmap-fails-with-an-empty-styles).

### 4. Connect and check

```dotenv
MAPSERVER_MAPFILE=/var/www/html/storage/maps/guide.map
```

```bash
php artisan mapserver:validate
php artisan mapserver:layers
```

`mapserver:layers --json` prints machine-readable output. Both commands accept a connection name.

## Render a map

```php
use OfflineAgency\LaravelMapserver\Data\BoundingBox;
use OfflineAgency\LaravelMapserver\Facades\MapServer;

Route::get('/map.png', function () {
    return MapServer::renderer()->render(
        extent: new BoundingBox(-180, -90, 180, 90), // minX, minY, maxX, maxY
        width: 1024,
        height: 512,
    )->toResponse();
});
```

All arguments are optional and default to the mapfile. The result is a `MapImage` with `bytes`, `mimeType`, `width` and `height`, plus `toResponse()`, `toBase64()` and `toDataUri()`.

```php
use OfflineAgency\LaravelMapserver\Enums\OutputFormatType;

MapServer::renderer()->renderLayer('area');  // one layer only
MapServer::renderer()->legend();
MapServer::renderer()->setOutputFormat(OutputFormatType::JPEG)->render();
```

`PNG`, `PNG8`, `JPEG`, `SVG` and `PDF` worked with the mapfile above. `GIF`, `KML` and `MVT` failed with it, even though the enum lists them.

You can also inject `MapRendererInterface`, `LayerManagerInterface` or `MapServerManager`, or call the `mapserver()` helper.

## Work with layers

```php
$layers = MapServer::layers();

$layers->all();              // Collection of LayerInfo
$layers->find('area');       // LayerInfo or null
$layers->findOrFail('area'); // or LayerNotFoundException

$layers->enable('area');
$layers->disable('area');
$layers->toggle('area');
```

`setFilter($layer, $expression)` and `setData($layer, $data)` are passed to MapServer. Never build them from unvalidated input.

Changes affect the mapfile **loaded in memory**. They are never saved, and are gone in the next PHP-FPM request.

## Use several mapfiles

Add connections to the published configuration:

```php
// config/mapserver.php
'maps' => [
    'main' => ['mapfile' => env('MAPSERVER_MAPFILE', '')],
    'cadastre' => ['mapfile' => env('MAPSERVER_CADASTRE_MAPFILE', '')],
],
```

```php
MapServer::renderer('cadastre')->render();
MapServer::layers('cadastre')->all();
```

Prefer the name as an argument. `MapServer::connection('cadastre')` also works, but it changes the connection for **every later call in the same request** that does not name one.

## WMS and WFS

```dotenv
MAPSERVER_OGC_ENABLED=true
```

| Method | URI | Result |
| --- | --- | --- |
| GET, POST | `/mapserver/wms` | WMS |
| GET, POST | `/mapserver/wfs` | WFS |
| GET | `/mapserver/map` | Default map as an image |
| GET | `/mapserver/legend` | Legend |
| GET | `/mapserver` | Information page |

Change the prefix with `MAPSERVER_OGC_PREFIX`. Check the service, then add its URL to QGIS or another GIS client:

```bash
curl 'http://localhost/mapserver/wms?SERVICE=WMS&REQUEST=GetCapabilities'
curl -o map.png 'http://localhost/mapserver/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=area&STYLES=&CRS=EPSG:4326&BBOX=-90,-180,90,180&WIDTH=800&HEIGHT=400&FORMAT=image/png'
```

WMS 1.3.0 uses latitude first with `EPSG:4326`, as in this `BBOX`.

### GetMap fails with an empty STYLES

WMS clients normally send `STYLES=` with no value. Laravel's default middleware turns the empty value into `null`, v0.0.8 drops it, and MapServer answers `Missing required parameter STYLES` as an HTTP 500. Two fixes were verified:

- add `"wms_allow_getmap_without_styles" "true"` to `WEB` / `METADATA` in the mapfile, as above. It works for every client;
- or send `STYLES=default`, if you control the client.

### Other limits

- The parameter name `SERVICE` must be **upper case** and in the query string; otherwise the response is a 400.
- **POST requests get a 419** with the default `web` middleware, because GIS clients have no CSRF token. Use GET, or replace the middleware in `mapserver.ogc.middleware`.
- A MapServer error, such as an unknown layer, is an HTTP 500 instead of an OGC exception report.
- `?map=/path/file.map` serves any `.map` file inside `MAPSERVER_MAPFILE_ROOT`, `/mapfiles` by default. Keep private mapfiles out of that directory.

## JSON API

```dotenv
MAPSERVER_API_ENABLED=true
```

| Method | URI under `/mapserver/api` | Result |
| --- | --- | --- |
| GET | `/maps` | Connections, with their **server file paths** |
| GET | `/maps/{connection}` and `/metadata` | Map information |
| GET | `/maps/{connection}/layers` and `/layers/{name}` | Layers |
| PATCH | `/maps/{connection}/layers/{name}` | Accepts `status`, `filter`, `data` |
| GET | `/maps/{connection}/render`, `/layers/{name}/render`, `/legend` | Images |

In v0.0.8:

- `render` uses `width`, `height` (1 to 4096) and `layers`. It validates `bbox`, `format` and `srs` but **ignores them**. Use WMS or your own route for those.
- `layers` turns on the listed layers without turning off the others.
- `PATCH` changes only the current request. It does not store anything.
- An unknown connection returns a 500; an unknown layer returns a 404.

## Protect the routes

Set the middleware in the published configuration. For example, with Sanctum installed:

```php
// config/mapserver.php
'ogc' => [
    // ...
    'middleware' => ['web', 'auth'],
],
'api' => [
    // ...
    'middleware' => ['api', 'auth:sanctum'],
],
```

Without this, anyone who can reach the API can read the paths of your mapfiles and send a layer `data` or `filter` value to MapServer. If a WMS service must be public, enable only the OGC routes and add rate limiting. Run `php artisan config:clear` after a change, and `php artisan route:list --path=mapserver` to check the result.

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `MAPSERVER_CONNECTION` | `main` | Default connection |
| `MAPSERVER_MAPFILE` | empty | Mapfile of `main` |
| `MAPSERVER_CACHE` | `false` | Cache rendered images; [read this first](#cache) |
| `MAPSERVER_CACHE_TTL` | `3600` | Cache lifetime in seconds |
| `MAPSERVER_OGC_ENABLED` | `false` | WMS and WFS routes |
| `MAPSERVER_OGC_PREFIX` | `mapserver` | Their prefix |
| `MAPSERVER_WMS_TILE_CACHE` | follows `MAPSERVER_CACHE` | Cache 512 × 512 GetMap tiles |
| `MAPSERVER_WMS_TILE_CACHE_CONTROL` | `public` | Start of the `Cache-Control` header |
| `MAPSERVER_API_ENABLED` | `false` | JSON API |
| `MAPSERVER_API_PREFIX` | `mapserver/api` | Its prefix |
| `MAPSERVER_OPENAPI_ENABLED` | `false` | OpenAPI document at `/mapserver/api-docs` |
| `MAPSERVER_FONTS_PATH`, `MAPSERVER_SYMBOLS_PATH` | empty | Font set and symbol set files |
| `MAPSERVER_PROJ_PATH` | empty | PROJ data directory |
| `MAPSERVER_TEMP_PATH` | `storage/app/mapserver` | Temporary files |
| `MAPSERVER_MAPFILE_ROOT` | `/mapfiles` | Directory allowed for `?map=` |
| `MAPSERVER_DEBUG` | `false` | MapServer debug output |

The upstream configuration page names the first variable `MAPSERVER_DEFAULT`; the released configuration reads `MAPSERVER_CONNECTION`. The `viewer` section has no effect in v0.0.8, which registers no viewer route.

### Cache

`MAPSERVER_CACHE=true` stores `MapImage` objects. New Laravel 13 applications refuse to restore objects from the cache, so the second render fails with a `TypeError`. Allow the two classes in `config/cache.php`:

```php
'serializable_classes' => [
    \OfflineAgency\LaravelMapserver\Data\MapImage::class,
    \OfflineAgency\LaravelMapserver\Enums\OutputFormatType::class,
],
```

The WMS tile cache stores plain arrays and does not need this. To use it alone, leave `MAPSERVER_CACHE` off and set `MAPSERVER_WMS_TILE_CACHE=true`. Cached tiles are sent as public and immutable: set `MAPSERVER_WMS_TILE_CACHE_CONTROL=private` for protected maps.

## Filament plugin

```php
use OfflineAgency\LaravelMapserver\Filament\MapServerPlugin;

return $panel->plugin(MapServerPlugin::make());
```

It adds a page that lists the configured connections, and three widgets: connection status, layer counts and WMS/WFS endpoints. The page is a list, not an interactive map.

## Client-side URLs

`WmsUrlBuilder` and `WmtsUrlBuilder` build tile URL templates for map libraries. They work with any server, and the package itself does not serve WMTS.

```php
use OfflineAgency\LaravelMapserver\WmsUrlBuilder;

$url = WmsUrlBuilder::make(url('/mapserver/wms'))
    ->layers(['area'])
    ->srid(3857)
    ->getMap();
```

The bounding box is a placeholder, `{bbox-epsg-3857}`, with its braces URL-encoded. The builder omits `STYLES` unless you call `styles()`, so the mapfile setting above is needed here too.

## Events

| Event | Properties |
| --- | --- |
| `MapFileLoaded` | `path` |
| `MapRendered` | `width`, `height`, `extent`, `format`, `durationMs` |
| `LayerToggled` | `layers` (names), `action` (`enable`, `disable` or `toggle`) |
| `OgcRequestHandled` | `service`, `request`, `durationMs`, `successful` |

They are in `OfflineAgency\LaravelMapserver\Events`.

## Testing and evidence

The [CI run](https://github.com/offline-agency/laravel-mapserver/actions/runs/48820620837) on the release commit passed on PHP 8.5 and 8.6 with Laravel 12 and 13. For this guide, on 30 December 2026, with PHP 8.5.14, Laravel 13.50.0 and MapServer 8.4.0:

- the upstream suite passed with the real extension: 1,918 tests;
- the mapfile, examples and limits above were checked with [this script](https://github.com/offline-agency/oa-doc-osp/blob/master/maintenance/fixtures/mapserver/verify.php).

Not checked: the Filament plugin in a running panel beyond the upstream tests, a QGIS connection, and the production Docker image.

## Source, support and license

Use the [repository](https://github.com/offline-agency/laravel-mapserver) for source, [issues](https://github.com/offline-agency/laravel-mapserver/issues) and [release notes](https://github.com/offline-agency/laravel-mapserver/releases). The `CHANGELOG.md` file stops at v0.0.7. The release has no security policy.

[MIT license](https://github.com/offline-agency/laravel-mapserver/blob/1c2fe3e6588379d9f170340130607420ee494bff/LICENSE).
