# Fixture Laravel MapServer v0.0.8

Verifica gli esempi e i limiti descritti in `laravel-mapserver.md` con l'estensione MapScript reale. `guide.map` è il mapfile pubblicato nella guida. Le richieste passano dal kernel HTTP di Laravel, quindi includono i middleware globali.

Da un checkout pulito del tag `v0.0.8` del pacchetto:

```bash
docker build -t mapserver-fixture /path/to/laravel-mapserver
fixture_dir=$(mktemp -d)
cp maintenance/fixtures/mapserver/composer.json "$fixture_dir/"
docker run --rm -v "$fixture_dir":/app mapserver-fixture composer install --no-interaction
docker run --rm -v "$PWD/maintenance/fixtures/mapserver":/fixture:ro -v "$fixture_dir":/app \
  mapserver-fixture php /fixture/verify.php /app
```

Esecuzione del 30 dicembre 2026: `PASS: 34 checks on PHP 8.5.14, Laravel 13.50.0, MapScript 8.4.0`.

Alcuni controlli confermano difetti della v0.0.8 (`STYLES` vuoto, cache dei render, parametri ignorati dall'API): se una release successiva li corregge, il controllo fallisce e la guida va aggiornata.
