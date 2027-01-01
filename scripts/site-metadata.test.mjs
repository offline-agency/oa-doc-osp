import test from 'node:test';
import assert from 'node:assert/strict';
import { currentOverviews, projectFacts, phpVersions, releaseName } from './site-metadata.mjs';
const release = (version, extra = {}) => ({ name: 'offline-agency/example', version, commit: version[0].repeat(40), route: `/example/${version}/`,
  pages: [{ title: 'Example', route: `/example/${version}/`, currentRoute: '/example/', source: 'example.md' }, { title: 'Usage', route: `/example/${version}/usage/`, currentRoute: '/example/usage/', source: 'example/usage.md' }], ...extra });
const releases = [release('2.0.0'), release('1.0.0')];
const sources = [{ name: 'offline-agency/example', selectedTag: '2.0.0', commit: '2'.repeat(40), repository: 'https://github.com/offline-agency/example', trust: { publisher: 'OFFLINE Agency' }, catalog: { maintenanceStatus: 'maintained', ecosystem: 'php' } }];
test('unversioned overview shows the selected release facts', () => {
  const facts = projectFacts('/example/', { snapshot: false }, releases, sources);
  assert.equal(facts.release, '2.0.0');
  assert.deepEqual(facts, projectFacts('/example/2.0.0/', { snapshot: true }, releases, sources));
});
test('older releases keep their own facts and subpages have none', () => {
  assert.equal(projectFacts('/example/1.0.0/', { snapshot: true }, releases, sources).status, 'Older release');
  assert.equal(projectFacts('/example/usage/', { snapshot: false }, releases, sources), null);
  assert.equal(projectFacts('/example/2.0.0/usage/', { snapshot: true }, releases, sources), null);
});
test('versioned compatibility lines have no unversioned overview', () => {
  assert.deepEqual(currentOverviews([release('2.0.0', { documentationKey: 'v2' })], sources), []);
});
test('another major drops the line from the package name, API versions stay', () => {
  const name = (title, version) => releaseName({ version, pages: [{ title }] });
  assert.equal(name('Example v4 — 1.0.0', '1.0.0'), 'Example'); assert.equal(name('Example v4 — v0.1.0', 'v0.1.0'), 'Example');
  assert.equal(name('Example v4 — 4.0.1', '4.0.1'), 'Example v4'); assert.equal(name('Example API v2 — 1.0.0', '1.0.0'), 'Example API v2');
});
test('whole PHP minor lines are listed, other constraints stay as declared', () => {
  assert.equal(phpVersions('~8.4.0 || ~8.5.0 || ~8.6.0'), '8.4 / 8.5 / 8.6');
  for (const value of ['^8.4', '^8.2|^8.3', '~8.4.1', '>=7.4']) assert.equal(phpVersions(value), value);
  assert.equal(phpVersions(undefined), null);
});
