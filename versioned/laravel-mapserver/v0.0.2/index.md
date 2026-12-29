---
title: "Laravel MapServer — v0.0.2"
description: "Archived Laravel MapServer v0.0.2 (commit a9566c3, 2026-05-19): requirements, changes since v0.0.1 and the README shipped with the tag."
permalink: /laravel-mapserver/v0.0.2/
packageVersion: "v0.0.2"
sourceCommit: a9566c3f82d3ed2b31062c48251d633bbe91bf1e
documentationSnapshot: true
documentationArchive: generated-tag
---
# Laravel MapServer v0.0.2

This archived page describes tag `v0.0.2` of [offline-agency/laravel-mapserver](https://github.com/offline-agency/laravel-mapserver). It is generated from the repository at that tag: the manifest, the history since the previous tag and the README shipped with the release. It is not a reviewed guide; read the [current documentation](/laravel-mapserver/) for the maintained release (v0.0.8).

## Release

| Fact | Value |
| --- | --- |
| Tag | [v0.0.2](https://github.com/offline-agency/laravel-mapserver/releases/tag/v0.0.2) |
| Commit | [`a9566c3f82d3ed2b31062c48251d633bbe91bf1e`](https://github.com/offline-agency/laravel-mapserver/tree/a9566c3f82d3ed2b31062c48251d633bbe91bf1e) |
| Commit date | 2026-05-19 |
| Composer package | `offline-agency/laravel-mapserver` |
| Packagist | Version `v0.0.2`, source reference matches this commit (checked 2026-12-29) |
| Declared license | MIT |

## Requirements

Declared in `composer.json` `require`:

- `php`: `^8.5`
- `illuminate/console`: `^12.0|^13.0`
- `illuminate/contracts`: `^12.0|^13.0`
- `illuminate/events`: `^12.0|^13.0`
- `illuminate/http`: `^12.0|^13.0`
- `illuminate/routing`: `^12.0|^13.0`
- `illuminate/support`: `^12.0|^13.0`
- `nunomaduro/termwind`: `^2.3`

## Changes since v0.0.1

[Compare v0.0.1...v0.0.2 on GitHub](https://github.com/offline-agency/laravel-mapserver/compare/v0.0.1...v0.0.2).

4 non-merge commits and 70 changed files.

Commits:

- `fac65f1` test: deepen controller, openapi, and composer-shape coverage to 1077
- `91d12d0` test: cross 1000 passing tests with namespace/invariants suites
- `b3874e5` test: increase coverage from 235 to 658 tests across the package
- `91db835` chore: update CHANGELOG.md for v0.0.1

Changed files:

- modified `CHANGELOG.md`
- modified `tests/Arch/ArchTest.php`
- modified `tests/Feature/Commands/InstallCommandTest.php`
- added `tests/Feature/Commands/ListLayersCommandTest.php`
- added `tests/Feature/Commands/ValidateMapFileCommandTest.php`
- modified `tests/Feature/Filament/MapServerPluginTest.php`
- modified `tests/Feature/MapServerManagerTest.php`
- modified `tests/Feature/Routes/ApiEndpointsTest.php`
- modified `tests/Feature/Routes/OgcEndpointsTest.php`
- modified `tests/Feature/Routes/OpenApiEndpointsTest.php`
- modified `tests/Feature/Routes/WelcomePageTest.php`
- modified `tests/Feature/ServiceProviderTest.php`
- added `tests/Unit/ComposerInvariantsTest.php`
- added `tests/Unit/Console/ConsoleInvariantsTest.php`
- added `tests/Unit/Contracts/InterfaceShapeTest.php`
- modified `tests/Unit/Data/BoundingBoxTest.php`
- modified `tests/Unit/Data/ClassInfoTest.php`
- added `tests/Unit/Data/DataInvariantsTest.php`
- modified `tests/Unit/Data/FeatureCollectionTest.php`
- modified `tests/Unit/Data/LayerInfoTest.php`
- modified `tests/Unit/Data/MapImageTest.php`
- modified `tests/Unit/Data/MapInfoTest.php`
- modified `tests/Unit/Data/OgcCapabilitiesTest.php`
- modified `tests/Unit/Data/OutputFormatTest.php`
- modified `tests/Unit/Data/ProjectionTest.php`
- modified `tests/Unit/Enums/ConnectionTypeTest.php`
- added `tests/Unit/Enums/EnumInvariantsTest.php`
- modified `tests/Unit/Enums/ImageModeTest.php`
- modified `tests/Unit/Enums/LayerTypeTest.php`
- modified `tests/Unit/Enums/MapUnitTest.php`
- modified `tests/Unit/Enums/OgcServiceTest.php`
- modified `tests/Unit/Enums/OutputFormatTypeTest.php`
- modified `tests/Unit/Enums/StatusTest.php`
- modified `tests/Unit/Enums/WmsImageFormatTest.php`
- modified `tests/Unit/Enums/WmsVersionTest.php`
- added `tests/Unit/Events/EventInvariantsTest.php`
- added `tests/Unit/Events/LayerToggledTest.php`
- added `tests/Unit/Events/MapFileLoadedTest.php`
- added `tests/Unit/Events/MapRenderedTest.php`
- modified `tests/Unit/Events/OgcRequestHandledTest.php`
- modified `tests/Unit/Exceptions/ExceptionHierarchyTest.php`
- added `tests/Unit/Exceptions/ExceptionInvariantsTest.php`
- modified `tests/Unit/Exceptions/OgcRequestExceptionTest.php`
- added `tests/Unit/Facades/MapServerFacadeTest.php`
- added `tests/Unit/Filament/FilamentInvariantsTest.php`
- added `tests/Unit/Filament/MapServerPluginRegistrationTest.php`
- added `tests/Unit/Filament/Pages/MapViewerTest.php`
- added `tests/Unit/Filament/Widgets/LayerStatsWidgetTest.php`
- added `tests/Unit/Filament/Widgets/MapPreviewWidgetTest.php`
- added `tests/Unit/Filament/Widgets/OgcRequestsWidgetTest.php`
- added `tests/Unit/HelpersTest.php`
- added `tests/Unit/Http/Controllers/MapServerControllerWelcomeTest.php`
- added `tests/Unit/Http/Controllers/OpenApiControllerUnitTest.php`
- added `tests/Unit/Http/HttpInvariantsTest.php`
- added `tests/Unit/Http/Middleware/ValidateOgcRequestTest.php`
- modified `tests/Unit/Http/RenderMapRequestTest.php`
- added `tests/Unit/Http/Resources/FeatureResourceTest.php`
- added `tests/Unit/Http/Resources/LayerResourceTest.php`
- added `tests/Unit/Http/Resources/MapResourceTest.php`
- added `tests/Unit/Http/UpdateLayerRequestTest.php`
- …and 10 more (see the comparison)

## README at v0.0.2

Shipped as [`README.md`](https://github.com/offline-agency/laravel-mapserver/blob/a9566c3f82d3ed2b31062c48251d633bbe91bf1e/README.md). Headings are shifted one level, HTML markup is reduced to text and images, repository links are kept only when their target exists at this tag, and external links verified as unreachable are shown as text.

::: v-pre
### Laravel MapServer

[![CI](https://github.com/offline-agency/laravel-mapserver/actions/workflows/ci.yml/badge.svg)](https://github.com/offline-agency/laravel-mapserver/actions)
[![Latest Version on Packagist](https://img.shields.io/packagist/v/offline-agency/laravel-mapserver.svg)](https://packagist.org/packages/offline-agency/laravel-mapserver)
[![PHP Version](https://img.shields.io/packagist/php-v/offline-agency/laravel-mapserver.svg)](https://packagist.org/packages/offline-agency/laravel-mapserver)
[![License](https://img.shields.io/packagist/l/offline-agency/laravel-mapserver.svg)](https://packagist.org/packages/offline-agency/laravel-mapserver)

Modern Laravel integration for the MapServer SWIG MapScript PHP API. Wraps the raw `php_mapscript.so` extension with an idiomatic service layer, DTOs, and OGC endpoint support.

#### Requirements

- PHP ^8.5
- Laravel ^12.0 | ^13.0
- MapServer 8.4+ with SWIG MapScript PHP extension (`php_mapscript.so`)

#### Installation

```bash
composer require offline-agency/laravel-mapserver
```

Publish the configuration file:

```bash
php artisan vendor:publish --tag=mapserver-config
```

#### Configuration

The configuration file (`config/mapserver.php`) uses a multi-map connections pattern similar to Laravel's database configuration:

```php
return [
    'default' => env('MAPSERVER_CONNECTION', 'main'),

    'maps' => [
        'main' => [
            'mapfile' => env('MAPSERVER_MAPFILE', ''),
            'cache' => false,
            'cache_ttl' => 3600,
        ],
        'cadastre' => [
            'mapfile' => env('MAPSERVER_CADASTRE_MAPFILE', ''),
        ],
    ],

    'ogc' => [
        'enabled' => env('MAPSERVER_OGC_ENABLED', false),
        'prefix' => 'mapserver',
        'middleware' => ['web'],
    ],
];
```

#### Quick Start

##### Render a Map

```php
use OfflineAgency\LaravelMapserver\Facades\MapServer;

// Render the default map
$image = MapServer::renderer()->render();
return $image->toResponse();

// Render with custom extent and size
$image = MapServer::renderer()
    ->setSize(1024, 768)
    ->setExtent(new BoundingBox(11.0, 45.0, 12.0, 46.0))
    ->render();
```

##### Work with Layers

```php
use OfflineAgency\LaravelMapserver\Facades\MapServer;

// List all layers
$layers = MapServer::layers()->all();

// Find a specific layer
$layer = MapServer::layers()->findOrFail('roads');

// Enable/disable layers
MapServer::layers()
    ->enable('roads', 'buildings')
    ->disable('boundaries');

// Set a filter
MapServer::layers()->setFilter('parcels', "([area] > 1000)");
```

##### Render a Single Layer

```php
$image = MapServer::renderer()->renderLayer('roads');
return $image->toResponse();
```

##### Multi-Map Connections

```php
// Use a named connection
$image = MapServer::connection('cadastre')->renderer()->render();

// Get layers from a specific connection
$layers = MapServer::connection('cadastre')->layers()->all();
```

##### Dependency Injection

```php
use OfflineAgency\LaravelMapserver\Contracts\MapRendererInterface;
use OfflineAgency\LaravelMapserver\Contracts\LayerManagerInterface;

class MapController extends Controller
{
    public function show(MapRendererInterface $renderer): Response
    {
        return $renderer->render()->toResponse();
    }

    public function layers(LayerManagerInterface $layers): JsonResponse
    {
        return response()->json($layers->all());
    }
}
```

##### Helper Function

```php
// Default connection
$image = mapserver()->renderer()->render();

// Named connection
$image = mapserver('cadastre')->renderer()->render();
```

#### OGC Endpoints

Enable OGC WMS/WFS endpoints by setting `MAPSERVER_OGC_ENABLED=true` in your `.env` file.

Available routes (with default `mapserver` prefix):

| Method     | URI                | Description        |
|------------|--------------------|--------------------|
| GET/POST   | `/mapserver/wms`   | WMS endpoint       |
| GET/POST   | `/mapserver/wfs`   | WFS endpoint       |
| GET        | `/mapserver/map`   | Direct map render  |
| GET        | `/mapserver/legend` | Legend image       |

Example WMS GetCapabilities request:

```
GET /mapserver/wms?SERVICE=WMS&REQUEST=GetCapabilities
```

#### Data Transfer Objects

All data returned from the package uses immutable readonly DTOs:

- **BoundingBox** - Geographic extent with `minX`, `minY`, `maxX`, `maxY`
- **MapImage** - Rendered image with `bytes`, `format`, `width`, `height`, `mimeType`
- **LayerInfo** - Layer metadata snapshot
- **Projection** - Coordinate reference system definition
- **OutputFormat** - Output format configuration

#### Thread Safety

The MapServer `msIO_*` buffer functions used for OGC dispatch are global state and **NOT thread-safe**. Do not use OGC endpoints with Swoole, Octane, or FrankenPHP. Use php-fpm for production MapServer workloads.

#### MapServer Installation

The `php_mapscriptng.so` extension must be installed separately. The recommended approach is Docker, but native installation is also supported.

**[Full installation guide](https://github.com/offline-agency/laravel-mapserver/blob/a9566c3f82d3ed2b31062c48251d633bbe91bf1e/docs/mapscript-setup.md)** — covers Docker, Ubuntu/Debian, macOS, manual compilation, verification, and troubleshooting.

Quick start with Docker (no native installation needed):

```bash
docker build -t laravel-mapserver .
docker compose run --rm shell
# Now inside the container with MapScript loaded
```

Quick start on Ubuntu/Debian:

```bash
sudo apt-get install php-mapscript   # if available for your PHP version
# Or compile from source — see docs/mapscript-setup.md
```

#### Docker

Two Docker images are provided:

| Image | Base | Purpose | Size |
|-------|------|---------|------|
| `Dockerfile` | php:8.5-cli | Development and testing | ~2 GB |
| `docker/Dockerfile` | php:8.5-fpm | Production (multi-stage) | ~400 MB |

##### Development / Testing

```bash
# Run the full test suite with MapScript loaded
docker compose run --rm test

# Interactive shell for debugging
docker compose run --rm shell
```

##### Production

Build the multi-stage FPM image for your Laravel application:

```bash
docker build -f docker/Dockerfile -t myapp-mapserver .
```

See `docker-compose.yml` for a commented production example pairing PHP-FPM with nginx.

#### Testing

```bash
composer test          # Run tests (MapScript tests skipped without extension)
composer test-coverage # Run tests with coverage
composer analyse       # Run PHPStan (level 9)
composer format        # Run Laravel Pint
composer ci            # Run all checks
```

Tests requiring `php_mapscript` are automatically skipped when the extension is not loaded. Use Docker for the complete suite.

#### Documentation

Full documentation, including the OGC and REST API references, lives at
[offline-agency.github.io/laravel-mapserver](https://offline-agency.github.io/laravel-mapserver).

#### Contributing

Please see CONTRIBUTING for details.

#### Sponsors

Building open-source GIS tooling for Laravel takes time. If this package
helps your project, please consider sponsoring development:

- [GitHub Sponsors](https://github.com/sponsors/offline-agency)
- [offlineagency.it](https://offlineagency.it)

#### License

The MIT License (MIT). Please see [License File](https://github.com/offline-agency/laravel-mapserver/blob/a9566c3f82d3ed2b31062c48251d633bbe91bf1e/LICENSE) for more information.
:::
