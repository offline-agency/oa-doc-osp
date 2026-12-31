<?php

declare(strict_types=1);

// Runs the behaviour described in laravel-mapserver.md against release 0.0.8 with the real MapScript extension.
use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Facade;
use OfflineAgency\LaravelMapserver\Contracts\MapRendererInterface;
use OfflineAgency\LaravelMapserver\Data\BoundingBox;
use OfflineAgency\LaravelMapserver\Data\MapImage;
use OfflineAgency\LaravelMapserver\Enums\OutputFormatType;
use OfflineAgency\LaravelMapserver\Events\LayerToggled;
use OfflineAgency\LaravelMapserver\Exceptions\LayerNotFoundException;
use OfflineAgency\LaravelMapserver\Facades\MapServer;
use OfflineAgency\LaravelMapserver\MapServerServiceProvider;
use OfflineAgency\LaravelMapserver\WmsUrlBuilder;
use OfflineAgency\LaravelMapserver\WmtsUrlBuilder;
use Orchestra\Testbench\Foundation\Application as Testbench;

$consumer = $argv[1] ?? exit("Usage: php verify.php CONSUMER_DIR\n");
require $consumer.'/vendor/autoload.php';

$checks = 0;
function check(bool $ok, string $label): void
{
    global $checks;
    if (! $ok) {
        fwrite(STDERR, "FAIL: $label\n");
        exit(1);
    }
    $checks++;
}
function app_with(array $config = [])
{
    $env = ['APP_ENV' => 'production', 'APP_KEY' => 'base64:'.base64_encode(str_repeat('a', 32)), 'MAPSERVER_API_ENABLED' => 'true', 'MAPSERVER_OGC_ENABLED' => 'true', 'MAPSERVER_MAPFILE' => __DIR__.'/guide.map'];
    foreach ($env as $key => $value) {
        putenv("$key=$value");
        $_ENV[$key] = $_SERVER[$key] = $value;
    }
    $app = Testbench::create(options: ['extra' => ['providers' => [MapServerServiceProvider::class], 'dont-discover' => ['*']]]);
    // cache.serializable_classes is false in the Laravel 13 application skeleton
    $app['config']->set($config + ['session.driver' => 'array', 'cache.default' => 'array', 'cache.serializable_classes' => false, 'app.debug' => false]);
    Facade::clearResolvedInstances();

    return $app;
}
function hit($app, string $method, string $uri, ?string $body = null, string $type = 'application/json')
{
    return $app->make(Kernel::class)->handle(Request::create($uri, $method, [], [], [], ['HTTP_ACCEPT' => 'application/json', 'CONTENT_TYPE' => $type], $body));
}

// Services
$app = app_with();
$image = MapServer::renderer()->render(new BoundingBox(-180, -90, 180, 90), 1024, 512);
check($image->width === 1024 && $image->mimeType === 'image/png' && str_starts_with($image->bytes, "\x89PNG"), 'render() with extent and size');
check($app->make(MapRendererInterface::class)->render()->toResponse()->headers->get('Content-Type') === 'image/png', 'injected renderer');
check(str_starts_with($image->toDataUri(), 'data:image/png;base64,'), 'data URI');
check(MapServer::renderer()->renderLayer('area') instanceof MapImage, 'renderLayer()');
check(MapServer::renderer()->legend()->mimeType === 'image/png', 'legend()');
try {
    MapServer::renderer()->renderLayer('missing');
    check(false, 'missing layer');
} catch (LayerNotFoundException) {
    check(true, 'missing layer');
}
$layers = MapServer::layers();
check($layers->count() === 1 && $layers->find('area')->type->value === 'polygon' && $layers->find('missing') === null, 'layer inspection');
$events = [];
Event::listen(LayerToggled::class, function (LayerToggled $event) use (&$events): void { $events[] = [$event->layers, $event->action]; });
$layers->disable('area');
check($layers->find('area')->status->value === 'off' && $events === [[['area'], 'disable']], 'LayerToggled exposes layers and action');
foreach ([['PNG', "\x89PNG"], ['JPEG', "\xff\xd8\xff"], ['SVG', '<?xml'], ['PDF', '%PDF']] as [$format, $magic]) {
    check(str_starts_with(MapServer::renderer()->setOutputFormat(constant(OutputFormatType::class."::$format"))->render()->bytes, $magic), "output format $format");
}

// Connections are sticky on the shared manager
$app = app_with(['mapserver.maps.second' => ['mapfile' => __DIR__.'/guide.map']]);
MapServer::connection('second')->layers()->disable('area');
check(MapServer::layers()->find('area')->status->value === 'off', 'connection() changes later calls');
check(MapServer::layers('main')->find('area')->status->value === 'on', 'an explicit name is not affected');

// Commands
check(Artisan::call('mapserver:layers', ['connection' => 'main', '--json' => true]) === 0 && json_decode(Artisan::output(), true)[0]['name'] === 'area', 'mapserver:layers --json');
check(Artisan::call('mapserver:validate') === 0, 'mapserver:validate');

// WMS and WFS through the HTTP kernel
$app = app_with();
$get = '/mapserver/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=area&CRS=EPSG:4326&BBOX=-90,-180,90,180&WIDTH=512&HEIGHT=512&FORMAT=image/png&STYLES=';
check(str_contains(hit($app, 'GET', '/mapserver/wms?SERVICE=WMS&REQUEST=GetCapabilities')->getContent(), 'WMS_Capabilities'), 'WMS GetCapabilities');
check(hit($app, 'GET', $get)->headers->get('content-type') === 'image/png', 'GetMap with the metadata');
check(str_contains(hit($app, 'GET', '/mapserver/wfs?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=area')->getContent(), 'FeatureCollection'), 'WFS GetFeature');
check(hit($app, 'GET', '/mapserver/wms?service=WMS&request=GetCapabilities')->getStatusCode() === 400, 'SERVICE must be upper case');
check(hit($app, 'POST', '/mapserver/wfs?SERVICE=WFS&REQUEST=GetCapabilities', '<x/>', 'text/xml')->getStatusCode() === 419, 'POST needs a CSRF token with the web middleware');
$strict = tempnam(sys_get_temp_dir(), 'map').'.map';
file_put_contents($strict, preg_replace('/^.*wms_allow_getmap_without_styles.*\n/m', '', file_get_contents(__DIR__.'/guide.map')));
$app = app_with(['mapserver.maps.main.mapfile' => $strict]);
check(hit($app, 'GET', $get)->getStatusCode() === 500, 'an empty STYLES fails without the metadata');
check(hit($app, 'GET', $get.'default')->getStatusCode() === 200, 'STYLES=default works without the metadata');
unlink($strict);

// Tile cache
$app = app_with(['mapserver.ogc.wms_tile_cache' => true, 'cache.default' => 'file']);
hit($app, 'GET', $get);
$cached = hit($app, 'GET', $get);
check($cached->getStatusCode() === 200 && str_contains((string) $cached->headers->get('cache-control'), 'immutable'), 'WMS tile cache');
// Render cache with the Laravel 13 default
$app = app_with(['mapserver.maps.main.cache' => true, 'cache.default' => 'file', 'cache.stores.file.path' => sys_get_temp_dir().'/oadoc-map-'.bin2hex(random_bytes(4))]);
MapServer::renderer()->render();
try {
    MapServer::renderer()->render();
    check(false, 'render cache');
} catch (TypeError) {
    check(true, 'the render cache fails with serializable_classes = false');
}
$app = app_with(['mapserver.maps.main.cache' => true, 'cache.default' => 'file', 'cache.serializable_classes' => [MapImage::class, OutputFormatType::class], 'cache.stores.file.path' => sys_get_temp_dir().'/oadoc-map-'.bin2hex(random_bytes(4))]);
MapServer::renderer()->render();
check(MapServer::renderer()->render() instanceof MapImage, 'the render cache works with the classes allowed');

// REST API
$app = app_with();
$api = '/mapserver/api/maps';
check(hit($app, 'GET', $api)->getData(true)['data'][0]['mapfile'] === __DIR__.'/guide.map', 'the API returns mapfile paths');
check(hit($app, 'GET', "$api/main/layers/missing")->getStatusCode() === 404 && hit($app, 'GET', "$api/missing/layers")->getStatusCode() === 500, 'API errors');
$plain = hit($app, 'GET', "$api/main/render?width=200&height=100")->getContent();
$ignored = hit($app, 'GET', "$api/main/render?width=200&height=100&bbox=0,0,1,1&format=svg&srs=EPSG:3857")->getContent();
check($plain === $ignored, 'bbox, format and srs are ignored');
check(hit($app, 'GET', "$api/main/render?width=5000")->getStatusCode() === 422, 'width limit');
$patched = hit($app, 'PATCH', "$api/main/layers/area", '{"status":"off","data":"other.shp"}')->getData(true)['data'];
check($patched['status'] === 'off' && $patched['data'] === 'other.shp', 'PATCH without authentication');
check(hit(app_with(), 'GET', "$api/main/layers/area")->getData(true)['data']['status'] === 'on', 'PATCH is lost in the next process');

// URL builders
check(str_contains(WmsUrlBuilder::make('/mapserver/wms')->layers(['area'])->srid(3857)->getMap(), 'CRS=EPSG%3A3857'), 'WmsUrlBuilder');
check(WmtsUrlBuilder::make('https://tiles.example.test/wmts')->layer('ortho')->getTileTemplate() === 'https://tiles.example.test/wmts/ortho/default/EPSG:3857/{z}/{x}/{y}.png', 'WmtsUrlBuilder');

echo "PASS: $checks checks on PHP ".PHP_VERSION.', Laravel '.app()->version().', MapScript '.MS_VERSION."\n";
