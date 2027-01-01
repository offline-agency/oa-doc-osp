import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { delayIssues, trackedPackages, updateSignals, validateSignals } from './signals.mjs';
const source = (name, selectedTag, extra = {}) => ({ name: `offline-agency/${name}`, repository: `https://github.com/offline-agency/${name}`, selectedTag, catalog: { maintenanceStatus: 'maintained' }, distribution: { registry: 'Packagist' }, ...extra });
const entry = (latest, extra = {}) => ({ latest, releasedOn: '2026-01-10', downloads: 100, stars: 3, ...extra });
const file = packages => ({ schemaVersion: 1, note: 'n', collectedOn: '2026-01-11', packages });
const release = (tag_name, extra = {}) => ({ tag_name, draft: false, prerelease: false, published_at: '2026-02-03T10:00:00Z', ...extra });

// Answers from fixed data; anything not listed behaves like an unreachable source.
function responses({ releases, stars, versions, downloads }, slug = 'a') {
  const known = {
    [`https://api.github.com/repos/offline-agency/${slug}/releases?per_page=100`]: releases,
    [`https://api.github.com/repos/offline-agency/${slug}`]: stars === undefined ? undefined : { stargazers_count: stars },
    [`https://repo.packagist.org/p2/offline-agency/${slug}.json`]: versions && { packages: { [`offline-agency/${slug}`]: versions } },
    [`https://packagist.org/packages/offline-agency/${slug}/stats.json`]: downloads === undefined ? undefined : { downloads: { total: downloads } },
  };
  const request = async url => { request.urls.push(url); if (known[url] === undefined) throw new Error('offline'); return known[url]; };
  request.urls = [];
  return request;
}
const update = (packages, sources, request) => updateSignals(file(packages), sources, request, '2026-02-04');

test('a new stable release updates version, date and figures', async () => {
  const request = responses({ releases: [release('1.10.0'), release('1.9.0')], stars: 4, versions: [{ version: '1.9.0', time: '2026-02-01T00:00:00+00:00' }, { version: '1.10.0', time: '2026-02-02T00:00:00+00:00' }], downloads: 150 });
  const { signals, changed, problems } = await update({ a: entry('1.2.0') }, [source('a', '1.2.0')], request);
  assert.deepEqual(signals.packages.a, { latest: '1.10.0', releasedOn: '2026-02-03', downloads: 150, stars: 4 });
  assert.equal(signals.collectedOn, '2026-02-04'); assert.equal(changed, true); assert.deepEqual(problems, []);
});
test('prereleases and drafts are ignored', async () => {
  const github = source('a', '1.2.0', { distribution: { registry: 'GitHub Releases (source)' } });
  const releases = [release('2.0.0-beta.1'), release('3.0.0', { prerelease: true }), release('4.0.0', { draft: true }), release('nightly'), release('1.2.0')];
  assert.equal((await update({ a: entry('1.2.0') }, [github], responses({ releases, stars: 3 }))).signals.packages.a.latest, '1.2.0');
  const versions = [{ version: 'dev-main' }, { version: '2.0.0-RC1' }, { version: '1.2.0' }];
  assert.equal((await update({ a: entry('1.2.0') }, [source('a', '1.2.0')], responses({ releases, stars: 3, versions, downloads: 100 }))).signals.packages.a.latest, '1.2.0');
});
test('unreachable sources keep every recorded value and are reported', async () => {
  const { signals, changed, problems } = await update({ a: entry('1.2.0') }, [source('a', '1.2.0')], responses({}));
  assert.deepEqual(signals, file({ a: entry('1.2.0') })); assert.equal(changed, false); assert.equal(problems.length, 4);
  const partial = await update({ a: entry('1.2.0') }, [source('a', '1.2.0')], responses({ versions: [{ version: '1.3.0', time: '2026-02-02T00:00:00+00:00' }], downloads: 'many' }));
  assert.deepEqual(partial.signals.packages.a, entry('1.3.0', { releasedOn: '2026-02-02' })); assert.equal(partial.problems.length, 3);
});
test('a lower version never replaces the recorded one', async () => {
  const { signals, problems } = await update({ a: entry('1.2.0') }, [source('a', '1.2.0')], responses({ releases: [release('1.1.0')], stars: 3, versions: [{ version: '1.1.0' }], downloads: 100 }));
  assert.deepEqual(signals.packages.a, entry('1.2.0')); assert.match(problems[0], /1\.1\.0, older than the recorded 1\.2\.0/);
});
test('the same version keeps its recorded name and takes the GitHub release date', async () => {
  const versions = [{ version: '1.2.0', time: '2026-01-20T00:00:00+00:00' }], run = (releases, recorded = {}) => update({ a: entry('v1.2.0', recorded) }, [source('a', 'v1.2.0')], responses({ releases, stars: 3, versions, downloads: 100 }));
  const corrected = await run([release('1.2.0')]);
  assert.equal(corrected.changed, true); assert.deepEqual(corrected.signals.packages.a, entry('v1.2.0', { releasedOn: '2026-02-03' }));
  assert.equal((await run([release('1.2.0')], { releasedOn: '2026-02-03' })).changed, false);
  // Without a GitHub release the commit date fills a gap but never replaces a recorded date.
  for (const releases of [undefined, []]) {
    assert.equal((await run(releases)).changed, false);
    assert.equal((await run(releases, { releasedOn: null })).signals.packages.a.releasedOn, '2026-01-20');
  }
});
test('a package outside Packagist follows GitHub and has no downloads', async () => {
  const request = responses({ releases: [release('v1.3.0')], stars: 0 });
  const { signals, problems } = await update({ a: entry('v1.2.0', { downloads: null, stars: null }) }, [source('a', 'v1.2.0', { distribution: { registry: 'GitHub Releases (source)' } })], request);
  assert.deepEqual(signals.packages.a, { latest: 'v1.3.0', releasedOn: '2026-02-03', downloads: null, stars: 0 });
  assert.deepEqual(problems, []); assert.ok(request.urls.every(url => !url.includes('packagist')));
});
test('a GitHub tag that Packagist does not offer is not a release', async () => {
  const request = responses({ releases: [release('1.0.2'), release('1.0.0')], stars: 3, versions: [{ version: '1.0.0' }], downloads: 100 });
  assert.equal((await update({ a: entry('1.0.0', { releasedOn: '2026-02-03' }) }, [source('a', '1.0.0')], request)).changed, false);
});
test('invalid signals are reported', () => {
  const sources = [source('a', '1.2.0')], errors = packages => validateSignals(file(packages), sources);
  assert.deepEqual(errors({ a: entry('1.2.0') }), []);
  assert.deepEqual(errors({ a: entry('1.2.0', { releasedOn: null, downloads: null, stars: null }) }), []);
  assert.match(errors({ a: entry('1.1.0') })[0], /older than the documented/);
  assert.match(errors({ a: entry('2.0.0-beta.1') })[0], /not a stable version/);
  assert.match(errors({ a: entry('1.2.0', { releasedOn: '2026-02-30' }) })[0], /releasedOn/);
  assert.match(errors({ a: entry('1.2.0', { downloads: '100' }) })[0], /downloads/);
  assert.match(errors({ a: entry('1.2.0', { forks: 1 }) })[0], /expected exactly/);
  assert.match(errors({})[0], /missing signals/);
  assert.match(errors({ a: entry('1.2.0'), b: entry('1.0.0') })[0], /not tracked/);
  assert.equal(validateSignals({ ...file({ a: entry('1.2.0') }), schemaVersion: 2, collectedOn: 'today' }, sources).length, 2);
});
test('legacy and unreleased packages are not tracked', () => {
  assert.deepEqual(trackedPackages([source('a', '1.0.0'), source('b', '1.0.0', { catalog: { maintenanceStatus: 'legacy' } }), source('c'), source('d', '1.0.0', { catalog: undefined })]).map(item => item.name), ['offline-agency/a']);
  const read = name => JSON.parse(readFileSync(new URL(`../maintenance/${name}`, import.meta.url)));
  assert.deepEqual(validateSignals(read('package-signals.json'), read('package-sources.json').packages), []);
});
test('each late version has one issue, closed when the guide catches up', () => {
  const late = file({ a: entry('1.3.0') }), plan = (selectedTag, existing) => delayIssues(late, [source('a', selectedTag)], existing);
  const issue = (version, state = 'OPEN', number = 7) => ({ number, state, title: `Guide behind: a v${version}` });
  const { open, close } = plan('1.2.0', []);
  assert.equal(open[0].title, 'Guide behind: a v1.3.0'); assert.match(open[0].body, /compare\/1\.2\.0\.\.\.1\.3\.0/); assert.deepEqual(close, []);
  assert.deepEqual(plan('1.2.0', [issue('1.3.0')]), { open: [], close: [] });
  assert.deepEqual(plan('1.2.0', [issue('1.3.0', 'CLOSED')]), { open: [], close: [] });
  assert.equal(plan('1.2.0', [issue('1.2.5')]).open.length, 1);
  assert.deepEqual(plan('1.3.0', [issue('1.2.5', 'OPEN', 5), issue('1.3.0'), issue('1.4.0', 'OPEN', 9), { number: 8, state: 'OPEN', title: 'Guide behind: a-b v1.0.0' }]), { open: [], close: [5, 7] });
});
