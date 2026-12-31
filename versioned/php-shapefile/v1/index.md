---
title: PHP Shapefile — v1 · v1.0.0
description: >-
  Read and write ESRI Shapefiles in PHP 8.4+ with WKT and GeoJSON conversion,
  DBF attributes and typed errors, without a framework or GDAL.
gitName: php-shapefile
packageVersion: v1.0.0
sourceCommit: dc5c3b2e297e26d570c37f3ac739c9f06f673c02
permalink: /php-shapefile/v1/
documentationSnapshot: true
documentationKey: v1
documentationChannel: stable
---

# PHP Shapefile

Read and write ESRI Shapefiles from plain PHP: geometries, DBF attributes, projection and charset files, with WKT and GeoJSON in both directions. It has no framework dependency and does not need GDAL.

It is a maintained fork of [gasparesganga/php-shapefile](https://github.com/gasparesganga/php-shapefile) 3.4.1 by Gaspare Sganga. Namespaces, classes and public methods are the same; the package name, the PHP version and [some behaviours](#migrate-from-gasparesganga-php-shapefile) differ.

This guide describes [release v1.0.0](https://github.com/offline-agency/php-shapefile/releases/tag/v1.0.0), available on [Packagist](https://packagist.org/packages/offline-agency/php-shapefile), checked on 30 December 2026.

## Requirements

- PHP `^8.4`. The release CI runs on 8.4, 8.5 and 8.6.
- The `iconv` extension, enabled in standard PHP builds.

## Installation

```bash
composer require offline-agency/php-shapefile:^1.0
```

The package conflicts with `gasparesganga/php-shapefile`, because both define the same classes. If your project already uses the original, see [Migrate](#migrate-from-gasparesganga-php-shapefile).

## Write a shapefile

Declare the shape type and the fields first, then write one record per geometry:

```php
use Shapefile\Geometry\Point;
use Shapefile\Shapefile;
use Shapefile\ShapefileWriter;

$writer = new ShapefileWriter('/data/stops.shp');
$writer->setShapeType(Shapefile::SHAPE_TYPE_POINT);
$writer->setCharset('UTF-8');
$writer->addCharField('NAME', 40);
$writer->addNumericField('LINES', 4);
$writer->addDateField('OPENED');

$stop = new Point(11.2558, 43.7696); // x (longitude), y (latitude)
$stop->setDataArray([
    'NAME' => 'Firenze SMN',
    'LINES' => 12,
    'OPENED' => new DateTimeImmutable('1935-10-30'),
]);
$writer->writeRecord($stop);

$writer = null; // completes the files
```

This creates `stops.shp`, `stops.shx`, `stops.dbf` and `stops.cpg`. A `.prj` file is written only if you pass its WKT to `setPRJ()`.

::: warning Close the writer before reading
The files are completed when the writer is destroyed. Set the variable to `null` and keep no other reference to it.
:::

- **Existing files** are never overwritten by default: the constructor throws `ERR_FILE_EXISTS`. Pass `[Shapefile::OPTION_EXISTING_FILES_MODE => Shapefile::MODE_OVERWRITE]` or `Shapefile::MODE_APPEND` as the second argument.
- **Text is written as given.** `setCharset()` only declares the charset in the `.cpg` file, so pass strings already encoded in it.
- **Every field needs a value.** A missing field throws `ERR_GEOM_MISSING_FIELD`; use `null` for no value.
- **Character widths count bytes.** Longer text is truncated. A number wider than its field throws `ERR_INPUT_NUMERIC_VALUE_OVERFLOW`.

### Field types

| Method | Stores |
| --- | --- |
| `addCharField($name, $size = 254)` | Text, up to 254 bytes |
| `addNumericField($name, $size = 10, $decimals = 0)` | Fixed-point number |
| `addFloatField($name, $size = 20, $decimals = 10)` | Floating-point number |
| `addDateField($name)` | `DateTimeInterface`, `Y-m-d` or `Ymd` |
| `addLogicalField($name)` | Boolean |
| `addMemoField($name)` | Long text, in a `.dbt` file |

### Build geometries from WKT, GeoJSON or arrays

`initFromWKT()`, `initFromGeoJSON()` and `initFromArray()` fill any geometry class:

```php
use Shapefile\Geometry\Polygon;

$area = new Polygon();
$area->initFromWKT('POLYGON((0 0, 10 0, 10 10, 0 10, 0 0), (2 2, 2 4, 4 4, 4 2, 2 2))');
$area->setData('CODE', 'A1');
```

Available classes in `Shapefile\Geometry`: `Point`, `MultiPoint`, `Linestring`, `MultiLinestring`, `Polygon` and `MultiPolygon`. The geometry must match the shape type of the layer.

## Read a shapefile

```php
use Shapefile\ShapefileReader;

$reader = new ShapefileReader('/data/stops.shp');

echo $reader->getTotRecords();

foreach ($reader as $number => $geometry) {   // record numbers start at 1
    echo $geometry->getWKT();                 // POINT(11.2558 43.7696)
    echo $geometry->getData('NAME');          // Firenze SMN
    $row = $geometry->getDataArray();         // all the attributes
}
```

The reader keeps one record in memory at a time, so large files can be iterated. Use `fetchRecord()` to read one record and advance; it returns `false` after the last one. `setCurrentRecord(2)` jumps to a record.

### What the attributes look like

| Field | Returned value | Without a value |
| --- | --- | --- |
| Character, memo | String, converted to UTF-8 | `''` |
| Numeric, float | **String**, such as `"12"` or `"3.2500"` | `''` when blank, `null` when written as NULL by GDAL |
| Date | `Y-m-d` string | `null` |
| Logical | `true` or `false` | `null` |

Cast numbers yourself. For `DateTime` objects, pass `Shapefile::OPTION_DBF_RETURN_DATES_AS_OBJECTS => true` to the reader. Field names are upper case by default.

### Export GeoJSON

`getGeoJSON($bbox, $feature)` returns a GeoJSON Feature, attributes included, when the second argument is `true`:

```php
$features = [];

foreach ($reader as $geometry) {
    if ($geometry->isDeleted() || $geometry->isEmpty()) {
        continue;
    }

    $features[] = json_decode($geometry->getGeoJSON(false, true), true, flags: JSON_THROW_ON_ERROR);
}

$collection = json_encode(['type' => 'FeatureCollection', 'features' => $features], JSON_THROW_ON_ERROR);
```

The library does not reproject coordinates. GeoJSON consumers expect WGS 84 longitude and latitude, so check `getPRJ()` and convert other systems with another tool first.

### Details worth knowing

- **Deleted rows are returned**, with `isDeleted()` set to `true`. GDAL hides them.
- **Empty geometries** return `true` from `isEmpty()` and `null` from `getGeoJSON()`. Their attributes are still available.
- **Polygons** come back with counterclockwise outer rings, the GeoJSON convention. A record with several outer rings is a `MultiPolygon`. Use `Shapefile::OPTION_FORCE_MULTIPART_GEOMETRIES` to always get the multipart class.
- **Charset** comes from the `.cpg` file, and defaults to `ISO-8859-1` without one. A numeric code page such as `1252` is not recognised and throws `ERR_DBF_CHARSET_CONVERSION`: read with `Shapefile::OPTION_DBF_CONVERT_TO_UTF8 => false` and convert the strings yourself.
- **M values** that are missing are returned as `false`.

## Errors

Every library error is a `Shapefile\ShapefileException`:

```php
use Shapefile\Shapefile;
use Shapefile\ShapefileException;
use Shapefile\ShapefileReader;

try {
    $reader = new ShapefileReader($path);
} catch (ShapefileException $exception) {
    $exception->getErrorType(); // for example Shapefile::ERR_FILE_EXISTS
    $exception->getMessage();
    $exception->getDetails();   // for example the path
}
```

| File | If it is missing |
| --- | --- |
| `.shp` | `ERR_FILE_EXISTS` |
| `.shx` | `ERR_FILE_EXISTS`. `Shapefile::OPTION_IGNORE_FILE_SHX => true` reads sequentially, without a record count |
| `.dbf` | `ERR_FILE_EXISTS`. `Shapefile::OPTION_IGNORE_FILE_DBF => true` reads geometries only |
| `.dbt` | `ERR_FILE_MISSING`, if the table has memo fields |
| `.prj`, `.cpg` | No error |

A truncated file throws `ERR_FILE_READING` or `ERR_DBF_EOF_REACHED`. With a truncated `.shp`, the records before the damage are returned first. The upstream [data contract](https://github.com/offline-agency/php-shapefile/blob/dc5c3b2e297e26d570c37f3ac739c9f06f673c02/docs/DATA-CONTRACT.md) lists every rule and case.

When the files come from users, also limit the upload size and extract archives into an empty directory.

## Migrate from gasparesganga/php-shapefile

```bash
composer remove gasparesganga/php-shapefile --no-update
composer require offline-agency/php-shapefile:^1.0
```

Your `Shapefile\…` imports stay the same. Check these changes from 3.4.1:

| Case | 3.4.1 | v1.0.0 |
| --- | --- | --- |
| PHP | 5.4 or later | 8.4 or later |
| Blank logical field | `true` | `null` |
| Logical field written with `''` | `true` | NULL |
| Numeric NULL written by GDAL | `"**********"` | `null` |
| `getData()` on a NULL value | Exception | `null` |
| Z records without M values | PHP `TypeError` | Read, with M as `false` |
| Truncated files, malformed WKT or GeoJSON | PHP errors | `ShapefileException` |

If another dependency requires the original package, Composer cannot install this one: the fork does not declare `replace`. The [migration guide](https://github.com/offline-agency/php-shapefile/blob/dc5c3b2e297e26d570c37f3ac739c9f06f673c02/docs/MIGRATION.md) has the complete list, including notes for subclasses.

## Testing and evidence

The [CI run](https://github.com/offline-agency/php-shapefile/actions/runs/48448552799) on the release commit passed. For this guide, on 30 December 2026:

- the upstream suite passed on PHP 8.5.4 with GDAL 3.13.3: 204 tests, 902 assertions;
- the examples above were run against the Packagist release with [this script](https://github.com/offline-agency/oa-doc-osp/blob/master/maintenance/fixtures/php-shapefile/verify.php).

## Source, support and license

Use the [repository](https://github.com/offline-agency/php-shapefile) for source and [issues](https://github.com/offline-agency/php-shapefile/issues). The tagged [changelog](https://github.com/offline-agency/php-shapefile/blob/dc5c3b2e297e26d570c37f3ac739c9f06f673c02/CHANGELOG.md) still labels v1.0.0 as unreleased, although it is published. The release has no security policy or contribution guide.

[MIT license](https://github.com/offline-agency/php-shapefile/blob/dc5c3b2e297e26d570c37f3ac739c9f06f673c02/LICENSE). Copyright Gaspare Sganga (original author) and Offline Agency (fork maintainer).
