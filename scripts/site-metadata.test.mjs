import test from 'node:test';
import assert from 'node:assert/strict';
import { currentOverviews, projectFacts } from './site-metadata.mjs';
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
