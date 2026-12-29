---
title: SPID Laravel Trentino — v3 · v3.0.0
description: >-
  Configure AAC Trentino OpenID Connect login, fiscal-code matching, SPID
  levels, rate limits and tamper-evident logs in v3.
gitName: spid-laravel-trentino
packageVersion: v3.0.0
sourceCommit: c5b86032295010509aa16f847fd56f0760598c7e
permalink: /spid-laravel-trentino/v3/
documentationSnapshot: true
documentationKey: v3
documentationChannel: stable
---

# SPID Laravel Trentino

Add SPID login to a Laravel application through AAC Trentino using OpenID Connect authorization code flow with PKCE. The package maps the AAC identity to a local Eloquent user, stores tokens in the Laravel session, and provides token refresh and validation middleware.

This is the **v3 guide**, verified against [v3.0.0](https://github.com/offline-agency/spid-laravel-trentino/releases/tag/v3.0.0) on 29 December 2026. [Packagist](https://packagist.org/packages/offline-agency/spid-laravel-trentino) source and dist references match the source commit above.

::: danger Upgrading from 2.x needs a planned step
Version 3.0 stores and looks up fiscal codes without the `TINIT-` prefix. If you deploy it without normalizing existing users, each of them gets a **second account** at the next login. Follow [Upgrade from 2.x](#upgrade-from-2-x) in order.
:::

## Versions and compatibility

| Documentation line | Latest stable | Status |
| --- | --- | --- |
| [v3](/spid-laravel-trentino/v3/) | `v3.0.0` | Current release |
| [v2](/spid-laravel-trentino/v2/) | `v2.3.0` | Previous line; the guide is kept for existing installations |

| Available since | APIs and behavior |
| --- | --- |
| `v2.0.0` | OIDC with PKCE, routes, user mapping, middleware, mock client |
| `v2.1.0` | Optional `session_fallback` recovery |
| `v2.2.0` | Transaction log and `spid:prune-logs` |
| `v2.3.0` | `transaction_log.fail_closed` and `spid:check-logs` |
| `v3.0.0` | Normalized fiscal codes, route rate limit, `required_acr`, `allowed_issuer_sources`, hash-chained logs with versioned keys, `spid:normalize-fiscal-codes`, `spid:verify-logs`, `spid:log-digest`, local AAC simulator |

No end-of-life date is documented for either line. At the v3.0.0 tag, the upstream security policy still lists only 2.x as supported.

## Requirements

The [Composer manifest](https://github.com/offline-agency/spid-laravel-trentino/blob/c5b86032295010509aa16f847fd56f0760598c7e/composer.json) requires PHP `^8.4`, Illuminate components `^12.69|^13.30`, and `jumbojett/openid-connect-php ^1.0.2`. Version 3 also requires `illuminate/filesystem` and `illuminate/validation`, which every Laravel application already has. An AAC OIDC client must be registered with your application's exact callback URL and the requested scopes. This guide does not establish the availability of an AAC account or service.

## Installation and setup

```bash
composer require offline-agency/spid-laravel-trentino:^3.0
php artisan vendor:publish --tag=spid-laravel-trentino-config
php artisan vendor:publish --tag=spid-laravel-trentino-migrations
```

Laravel discovers `SpidTrentinoServiceProvider` and the `SpidTrentino` facade. The provider binds the OIDC client and scoped service, registers middleware, loads the namespaced views and optionally the routes. To customize the Blade button, publish `--tag=spid-laravel-trentino-views`. Review the published migrations against your user schema before running `php artisan migrate`: the package adds a unique nullable `fiscal_code`, profile columns and `spid_profile`, makes `email` and `password` nullable, creates the transaction log table, and adds its hash-chain columns and the `<table>_heads` and `<table>_checkpoints` tables. The user migration targets `users`; selecting another auth model does not rename this migration's table.

Configure your application's `.env` with the AAC-issued client credentials:

```dotenv
SPID_TRENTINO_CLIENT_ID=your-client-id
SPID_TRENTINO_CLIENT_SECRET=your-client-secret
SPID_TRENTINO_REDIRECT_URI=https://your-app.test/spid/callback
SPID_TRENTINO_PROVIDER_URL=https://aac-test.cloud-test.tndigit.it
SPID_TRENTINO_SCOPES="openid profile.codicefiscale.me email offline_access"
```

The provider shown is the default AAC test environment. Set the provider appropriate to your registered deployment. The callback URL must match the registration. When `redirect_uri` is unset, the package generates an absolute URL from the callback path.

Prepare the model configured by `auth.providers.users.model`:

```php
protected $fillable = [
    'name', 'email', 'password', 'fiscal_code', 'surname',
    'preferred_username', 'locale', 'zoneinfo',
];

protected function casts(): array
{
    return ['password' => 'hashed', 'spid_profile' => 'array'];
}
```

The model must extend Eloquent `Model` and implement Laravel's `Authenticatable` contract. Users are found or created by the normalized fiscal code: trimmed, uppercase and without the `TINIT-` prefix. The raw claim stays available in `getEntiCodiceFiscale()` and in `spid_profile`. The package updates profile fields, sets fiscal code and profile explicitly, and assigns the supplied email only if another local user does not already own it. It does not merge accounts by email. Applications with existing accounts should decide how those accounts acquire fiscal codes before rollout.

## Quick start

The default routes run under `web` middleware:

| Method | Path | Route name |
| --- | --- | --- |
| GET | `/spid/login` | `spid.login` |
| GET | `/spid/callback` | `spid.callback` |
| POST | `/spid/logout` | `spid.logout` |

Add the login button to a Blade view:

```blade
<x-spid-laravel-trentino::login-button />
```

Protect application routes in `routes/web.php`, with refresh before validation:

```php
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'spid.refresh', 'spid.valid'])->group(function () {
    Route::get('/account', fn () => 'Hello, '.auth()->user()->name);
});
```

If SPID is your guest entry point, configure Laravel's guest redirect in the existing `withMiddleware` callback in `bootstrap/app.php`:

```php
$middleware->redirectGuestsTo(fn () => route('spid.login'));
```

After AAC returns to the callback, the controller authenticates the local user and redirects to the intended URL. With no intended URL it uses `redirect_to`; when unset, a user with `hasRole('admin')` goes to `/admin/dashboard`, and others go to `/`. Set `SPID_TRENTINO_REDIRECT_TO=/account` for an explicit fallback.

Logout through a CSRF-protected POST form:

```blade
<form method="POST" action="{{ route('spid.logout') }}">
    @csrf
    <button type="submit">Log out</button>
</form>
```

Logout ends the local Laravel session. The package does not revoke provider tokens. Authentication errors are flashed under `OfflineAgency\SpidLaravelTrentino\SessionKeys::ERROR` and redirect to `error_redirect_to` (default `/`).

## Configuration reference

Keys below are relative to `spid-laravel-trentino` in the published config file.

| Key | Default / behavior |
| --- | --- |
| `client_id`, `client_secret` | Read from the corresponding `SPID_TRENTINO_*` variables |
| `provider_url` | AAC test environment; discovery uses `/.well-known/openid-configuration` |
| `redirect_uri` | Configured callback URL, otherwise generated from `routes.callback` |
| `scopes` | `openid profile.codicefiscale.me email offline_access`; `openid` is always added |
| `cache_ttl` | `3600` seconds for discovery/JWKS caching; `0` disables caching |
| `session_fallback` (2.1+) | `false`; `SPID_TRENTINO_SESSION_FALLBACK` enables one-use cached login recovery bound to IP and user agent |
| `register_routes` | `true`; set false when supplying your own named routes |
| `routes.login`, `routes.callback`, `routes.logout` | Paths in the route table above |
| `auth_controller` | `OfflineAgency\SpidLaravelTrentino\Http\Controllers\SpidAuthController` |
| `redirect_to` | `SPID_TRENTINO_REDIRECT_TO`, otherwise role-based fallback |
| `logout_redirect_to`, `error_redirect_to` | `/` |
| `throttle` (3.0+) | `20,1`: 20 requests per minute for each IP address and route, on login and callback; `SPID_TRENTINO_THROTTLE` changes it and `null` disables it |
| `required_acr` (3.0+) | `null`; `SPID_TRENTINO_REQUIRED_ACR` sets the minimum level, for example `SpidL2` |
| `allowed_issuer_sources` (3.0+) | `null`; `SPID_TRENTINO_ALLOWED_ISSUER_SOURCES` lists the accepted identity providers, separated by commas |
| `claims.acr`, `claims.issuer_source` (3.0+) | Ordered locations where the level and the identity provider are read |
| `local_simulator.*` (3.0+) | Disabled; see [Local simulator](#local-simulator) |

### Rate limit

Over the limit, the login and callback routes answer `429 Too Many Requests`. Behind a proxy, configure Laravel's [trusted proxies](https://laravel.com/docs/requests#configuring-trusted-proxies): otherwise every user shares the proxy's address and its limit. Raise the value, for example to `60,1`, when many users share one address.

### SPID level and identity provider

With `required_acr` set, the package requests that level from AAC and checks it again on the callback. It accepts higher levels and rejects a login whose level is lower or cannot be determined. A rejected login raises `Exceptions\AuthenticationRejected`, and the user sees a dedicated message.

::: warning Test this against your AAC environment
The claim names come from the package and have not been confirmed upstream against a real AAC response ([KI-01](https://github.com/offline-agency/spid-laravel-trentino/blob/c5b86032295010509aa16f847fd56f0760598c7e/docs/known-issues.md)). If AAC uses different names, `required_acr` can reject every login. Try it on the AAC test environment first, and adjust `claims` if needed.
:::

Read the pinned [security guide](https://github.com/offline-agency/spid-laravel-trentino/blob/c5b86032295010509aa16f847fd56f0760598c7e/docs/security.md) before enabling session fallback. Keep session cookies and shared cache correctly configured across your application instances.

## Tokens, identity and events

The provider sets PKCE to `S256`. The client stores state, nonce and verifier in Laravel's session; the callback consumes that state and delegates signature/claim validation to Jumbojett with package checks for issuer/subject types, client audience and integer ID-token expiry. This is the source contract, not a live AAC interoperability certification. Avoid bypassing the normal callback with DTO construction.

For custom local account mapping, extend `Http\Controllers\SpidAuthController`, override the protected `authenticateFromSpid(SpidTrentinoUser $spidUser): void` hook, and set `auth_controller` to your class. `redirectTo()` and `spidLoginFailed(OpenIDConnectClientException $exception)` are also protected hooks. Preserve the application's account-linking rules and session regeneration in a replacement authentication hook.

`spid.refresh` refreshes tokens expiring within 60 seconds when a refresh token exists. A failed refresh forgets the tokens so the following `spid.valid` can end the session. `spid.valid` requires stored identity and access token plus an unexpired local expiry; it redirects HTML requests to login and returns HTTP 419 for JSON requests. It does not introspect the provider token on every request. Use them together in the order shown. These middleware complement application authentication and authorization; app permissions still belong to your application.

The `OfflineAgency\SpidLaravelTrentino\SpidTrentino` service exposes `redirectToLogin()`, `handleCallback()`, `refreshAccessToken()`, `logout()` and `getUserInfo()`. `handleCallback()` returns a `SpidTrentinoUser` and dispatches `Events\SpidTrentinoLoggedIn`; the controller subsequently authenticates the local user. Do not assume a logged-in local user inside that event listener. `Events\SpidTrentinoLoggedOut` is dispatched after local logout when an identity was present. These event classes use the package namespace.

For an already obtained AAC userinfo payload, the DTO can be used independently:

```php
use OfflineAgency\SpidLaravelTrentino\SpidTrentinoUser;

$identity = SpidTrentinoUser::fromArray([
    'given_name' => 'Example',
    'family_name' => 'User',
    'enti-codicefiscale' => ['fiscalCode' => 'TINIT-EXAMPLE'],
]);

$name = $identity->getName();
$fiscalCode = $identity->getFiscalNumber(); // EXAMPLE
$profile = $identity->toArray();
```

Hydrating a DTO does not authenticate an identity. The normal callback validates the OIDC response and rejects an empty fiscal code. Since 3.0, claims are read with or without the `enti-` prefix. See the [DTO reference](https://github.com/offline-agency/spid-laravel-trentino/blob/c5b86032295010509aa16f847fd56f0760598c7e/docs/user-dto.md) for additional claims and JSON methods.

## Transaction logs

Logging is enabled by default. Since 3.0 each row is linked to the previous one by a hash chain, so a changed or missing row can be detected. Payloads are encrypted using Laravel's application key and carry an HMAC; searchable metadata, including some identity and request fields, remain in clear database columns. Access and refresh token payload values are hashed. See the [source transaction-log guide](https://github.com/offline-agency/spid-laravel-trentino/blob/c5b86032295010509aa16f847fd56f0760598c7e/docs/transaction-log.md) for the exact recorded fields.

| Environment variable | Default |
| --- | --- |
| `SPID_TRENTINO_TRANSACTION_LOG_ENABLED` | `true` |
| `SPID_TRENTINO_TRANSACTION_LOG_TABLE` | `spid_transaction_logs` |
| `SPID_TRENTINO_TRANSACTION_LOG_RETENTION_MONTHS` | `24` |
| `SPID_TRENTINO_TRANSACTION_LOG_FAIL_CLOSED` | `false` |
| `SPID_TRENTINO_TRANSACTION_LOG_KEYS` | None; `id:secret` pairs separated by commas |
| `SPID_TRENTINO_TRANSACTION_LOG_CURRENT_KEY` | `app`, which means `APP_KEY` |
| `SPID_TRENTINO_TRANSACTION_LOG_DIGEST_DISK` | None; daily digests are off |

The default logs write failures and continues login. Enabling fail-closed aborts login or refresh when a log write fails; logout remains available. Monitor the log in either configuration:

```bash
php artisan spid:check-logs --max-age=24h --sample=20
php artisan spid:verify-logs
php artisan spid:prune-logs --dry-run
```

`spid:check-logs` reports disabled/missing logging, recent write failures without later rows, missing writes after a recent login, and sampled integrity failures. Without recent activity it can warn and still succeed; it does not actively test an AAC login. The pruning command deletes old rows unless `--dry-run` is used and clamps retention to at least 24 months. `spid:verify-logs` checks signatures and chain links; rows written before 3.0 are reported as legacy rows. `spid:log-digest` writes the daily digest of the chain to the configured disk, which should be write-once storage.

Schedule the maintenance commands in your application:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('spid:prune-logs')->daily();
Schedule::command('spid:log-digest')->dailyAt('00:30');
Schedule::command('spid:verify-logs')->weekly();
```

 These are package behaviors, not an assessment of a deployment's legal compliance.

Keep every key that signed or encrypted a retained row. After you rotate `APP_KEY`, list the old one in `APP_PREVIOUS_KEYS`: 3.0 uses it both to decrypt and to verify older rows, which 2.3.0 could not do.

## Local simulator

Since 3.0 you can try the whole login on your machine without AAC. Enable it in a `local` environment, then run `php artisan config:clear`:

```dotenv
APP_ENV=local
SPID_TRENTINO_LOCAL_SIMULATOR=true
```

`/spid/login` then opens a page where you choose an existing user or a made-up identity, or deny consent. The simulator never runs when the environment is `production`. Use the mock client below for automated tests.

## Upgrade from 2.x

Going back to 2.x after this upgrade needs a database restore: 2.x looks users up in the old format. Take a backup first.

1. Install 3.0 on a copy of production data and see what would change:

   ```bash
   php artisan spid:normalize-fiscal-codes --dry-run
   ```

2. If the command reports conflicts, some people already have two accounts. Merge them or correct their `fiscal_code`, then run it again.
3. In production, deploy in this order so that nobody logs in between the new code and the normalization:

   ```bash
   php artisan down
   # deploy 3.0 and install its dependencies
   php artisan vendor:publish --tag=spid-laravel-trentino-migrations
   php artisan migrate
   php artisan spid:normalize-fiscal-codes
   php artisan up
   ```

   If you commit published migrations, publish and commit the new one before the deployment.
4. With several servers, use shared maintenance mode (`APP_MAINTENANCE_DRIVER=cache` with a shared cache store) and keep every 2.x server out of rotation until the command has finished.

Until the new migration runs, transaction log writes fail. Logins continue, unless `fail_closed` is enabled.

Also check code and external systems that expect `TINIT-` in the fiscal code, tests that compare stored values with `MockOpenIDConnectClient::FISCAL_CODE` (use `NORMALIZED_FISCAL_CODE`), and the new [rate limit](#rate-limit). The [upgrade guide](https://github.com/offline-agency/spid-laravel-trentino/blob/c5b86032295010509aa16f847fd56f0760598c7e/UPGRADE.md) covers every step.

## Testing and troubleshooting

On 29 December 2026 the package's own test suite passed on v3.0.0 with PHP 8.5.4 and Laravel 13.49: 479 tests. The site's offline check of the user DTO, log redaction, token response and session expiry passed too. No login against a real AAC service was made.

Application tests can bind the included `Testing\MockOpenIDConnectClient` to `OpenIdConnect\LaravelOpenIDConnectClient`; it uses fixed tokens and mock claims without HTTP. This tests application behavior, not real token signature validation. See [upstream testing instructions](https://github.com/offline-agency/spid-laravel-trentino/blob/c5b86032295010509aa16f847fd56f0760598c7e/docs/development.md).

Check callback URL registration and the requested fiscal-code scope for failed callbacks, user schema/fillable/casts for persistence errors, middleware order for expired sessions, and the log table plus `spid:check-logs` for transaction-log failures. See [known issues](https://github.com/offline-agency/spid-laravel-trentino/blob/c5b86032295010509aa16f847fd56f0760598c7e/docs/known-issues.md) and [troubleshooting](https://github.com/offline-agency/spid-laravel-trentino/blob/c5b86032295010509aa16f847fd56f0760598c7e/docs/troubleshooting.md).

## Source, support and license

Use the [repository](https://github.com/offline-agency/spid-laravel-trentino) for issues and contributions, and the [security policy](https://github.com/offline-agency/spid-laravel-trentino/blob/c5b86032295010509aa16f847fd56f0760598c7e/SECURITY.md) for private vulnerability reporting. The package is distributed under the [MIT license](https://github.com/offline-agency/spid-laravel-trentino/blob/c5b86032295010509aa16f847fd56f0760598c7e/LICENSE.md).
