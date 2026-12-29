# Fixture Filament MongoDB v0.3.0

`GuideTest.php` contiene modelli, Resource e pagine di `filament-mongodb.md`. Si esegue dentro un checkout del tag `v0.3.0`, di cui usa `TestCase`, con un server MongoDB 8.0 usa e getta: i test eliminano il database `filament_mongodb_testing`.

```bash
cd /path/to/filament-mongodb
composer require --dev -W "offline-agency/laravel-mongo-auto-sync:^4.6"
mkdir -p tests/Feature/Guide
cp /path/to/oa-doc-osp/maintenance/fixtures/filament-mongodb/GuideTest.php tests/Feature/Guide/
GUIDE_CHILDREN=left MONGODB_URI=mongodb://127.0.0.1:27017 vendor/bin/pest tests/Feature/Guide
```

`GUIDE_CHILDREN` indica cosa ci si aspetta per i figli con `onParentDelete = delete`: `left` con Auto Sync da 4.0.0 a 4.6.0, `deleted` con `dev-master#4083c96f5c64193189405c8d8110790a7364f3de`.

Esecuzione del 30 dicembre 2026: 3 test e 22 asserzioni superati in entrambi i casi (PHP 8.5, Laravel 13.50.0, Filament 5.12.7, MongoDB 8.0). La suite upstream completa è riassunta in `maintenance/evidence/filament-mongodb-0.3.0.json`.
