# Fixture PHP Shapefile v1.0.0

Esegue gli esempi di `php-shapefile.md` sul pacchetto installato da Packagist. I file vengono creati in una directory temporanea ed eliminati alla fine.

```bash
fixture_dir=$(mktemp -d)
composer require --working-dir="$fixture_dir" --no-interaction offline-agency/php-shapefile:1.0.0
SHAPEFILE_AUTOLOAD="$fixture_dir/vendor/autoload.php" php maintenance/fixtures/php-shapefile/verify.php
```

Esecuzione del 30 dicembre 2026: `PASS: 20 checks on PHP 8.5.4`.
