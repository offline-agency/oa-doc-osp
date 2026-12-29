<?php

declare(strict_types=1);

// Runs the examples of php-shapefile.md against an installed release. See README.md.
use Shapefile\Geometry\Point;
use Shapefile\Geometry\Polygon;
use Shapefile\Shapefile;
use Shapefile\ShapefileException;
use Shapefile\ShapefileReader;
use Shapefile\ShapefileWriter;

$autoload = getenv('SHAPEFILE_AUTOLOAD') ?: exit("Set SHAPEFILE_AUTOLOAD to vendor/autoload.php\n");
require $autoload;
set_error_handler(static function (int $level, string $message): never { throw new ErrorException($message); });

$checks = 0;
$check = static function (bool $ok, string $label) use (&$checks): void {
    if (! $ok) { fwrite(STDERR, "FAIL: $label\n"); exit(1); }
    $checks++;
};
$dir = sys_get_temp_dir().'/oadoc-shapefile-'.bin2hex(random_bytes(4));
mkdir($dir);

try {
    // Write points
    $writer = new ShapefileWriter("$dir/stops.shp");
    $writer->setShapeType(Shapefile::SHAPE_TYPE_POINT);
    $writer->setCharset('UTF-8');
    $writer->addCharField('NAME', 40);
    $writer->addNumericField('LINES', 4);
    $writer->addDateField('OPENED');
    $stop = new Point(11.2558, 43.7696);
    $stop->setDataArray(['NAME' => 'Firenze SMN', 'LINES' => 12, 'OPENED' => new DateTimeImmutable('1935-10-30')]);
    $writer->writeRecord($stop);
    $stop = new Point(12.3155, 45.4408);
    $stop->setDataArray(['NAME' => 'Città di Venezia', 'LINES' => null, 'OPENED' => null]);
    $writer->writeRecord($stop);
    $writer = null;
    foreach (['shp', 'shx', 'dbf', 'cpg'] as $extension) $check(is_file("$dir/stops.$extension"), "stops.$extension written");
    $check(! is_file("$dir/stops.prj"), 'no .prj without setPRJ()');

    // Read them back
    $reader = new ShapefileReader("$dir/stops.shp");
    $rows = [];
    foreach ($reader as $number => $geometry) $rows[$number] = [$geometry->getWKT(), $geometry->getDataArray()];
    $check($reader->getTotRecords() === 2 && array_keys($rows) === [1, 2], 'record numbers start at 1');
    $check($rows[1][1] === ['NAME' => 'Firenze SMN', 'LINES' => '12', 'OPENED' => '1935-10-30'], 'numbers and dates are strings');
    $check($rows[2][1]['NAME'] === 'Città di Venezia' && $rows[2][1]['OPENED'] === null, 'UTF-8 text and NULL date');
    $check($rows[2][1]['LINES'] === '', 'blank number written by this library reads as an empty string');
    $reader->setCurrentRecord(2);
    $check($reader->fetchRecord()->getData('NAME') === 'Città di Venezia', 'random access');
    $check($reader->fetchRecord() === false, 'fetchRecord() returns false at the end');

    // GeoJSON FeatureCollection
    $features = [];
    foreach ($reader as $geometry) {
        if ($geometry->isDeleted() || $geometry->isEmpty()) continue;
        $features[] = json_decode($geometry->getGeoJSON(false, true), true, flags: JSON_THROW_ON_ERROR);
    }
    $check(count($features) === 2 && $features[0]['type'] === 'Feature' && $features[0]['properties']['NAME'] === 'Firenze SMN' && $features[0]['geometry']['type'] === 'Point', 'GeoJSON features with properties');
    $reader = null;

    // Polygon with a hole, from WKT
    $area = new Polygon;
    $area->initFromWKT('POLYGON((0 0, 10 0, 10 10, 0 10, 0 0), (2 2, 2 4, 4 4, 4 2, 2 2))');
    $area->setData('CODE', 'A1');
    $writer = new ShapefileWriter("$dir/areas.shp");
    $writer->setShapeType(Shapefile::SHAPE_TYPE_POLYGON);
    $writer->addCharField('CODE', 10);
    $writer->writeRecord($area);
    $writer = null;
    $reader = new ShapefileReader("$dir/areas.shp");
    $polygon = $reader->fetchRecord();
    $check($polygon instanceof Polygon && $polygon->getNumRings() === 2, 'polygon keeps its hole');
    $check($polygon->isCounterClockwise(), 'outer rings are returned counterclockwise');
    $check($reader->getCharset() === 'ISO-8859-1', 'default charset without .cpg');
    $reader = null;

    // Errors
    $errors = static function (callable $callback): ?string {
        try { $callback(); return null; } catch (ShapefileException $exception) { return $exception->getErrorType(); }
    };
    $check($errors(static fn () => new ShapefileReader("$dir/missing.shp")) === Shapefile::ERR_FILE_EXISTS, 'missing file');
    $check($errors(static fn () => new ShapefileWriter("$dir/stops.shp")) === Shapefile::ERR_FILE_EXISTS, 'existing files are preserved');
    unlink("$dir/areas.dbf");
    $check($errors(static fn () => new ShapefileReader("$dir/areas.shp")) === Shapefile::ERR_FILE_EXISTS, 'missing .dbf');
    $reader = new ShapefileReader("$dir/areas.shp", [Shapefile::OPTION_IGNORE_FILE_DBF => true]);
    $check($reader->fetchRecord() instanceof Polygon, 'geometries without .dbf');
    $reader = null;

    // Append
    $writer = new ShapefileWriter("$dir/stops.shp", [Shapefile::OPTION_EXISTING_FILES_MODE => Shapefile::MODE_APPEND]);
    $stop = new Point(9.2042, 45.4860);
    $stop->setDataArray(['NAME' => 'Milano Centrale', 'LINES' => 24, 'OPENED' => '1931-07-01']);
    $writer->writeRecord($stop);
    $writer = null;
    $reader = new ShapefileReader("$dir/stops.shp");
    $check($reader->getTotRecords() === 3, 'append mode');
    $reader = null;
} finally {
    array_map('unlink', glob("$dir/*"));
    rmdir($dir);
}
echo "PASS: $checks checks on PHP ".PHP_VERSION."\n";
