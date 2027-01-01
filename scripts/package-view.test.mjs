import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { catalog } from './catalog.mjs';
import { groupedNav, homeProjects, installCommand, isBehind, isLastOfLine, isRecent, laravelRange, lineOf, markdownCopy, packageView, validateRelations, versionGroups, versionLabel } from './package-view.mjs';
const { versionContext } = createRequire(import.meta.url)('./documentation-versions.cjs');
const read = file => JSON.parse(readFileSync(new URL(`../maintenance/${file}`, import.meta.url)));
const { releases } = read('documentation-versions.json'), { packages } = read('package-sources.json'), signals = read('package-signals.json');
// Fixed figures, a release behind nothing and one news: refreshing the registries or publishing a release must not break these tests.
const mongo = 'offline-agency/laravel-mongo-auto-sync', sources = structuredClone(packages), pinned = sources.find(item => item.name === mongo);
pinned.catalog.news = { version: pinned.selectedTag, text: 'Example.' };
const fixed = structuredClone(signals); fixed.packages['laravel-mongo-auto-sync'] = { ...fixed.packages['laravel-mongo-auto-sync'], latest: pinned.selectedTag, releasedOn: '2026-12-16' };
const view = (route, extra = fixed) => packageView(versionContext(route, releases, sources), sources, extra, Date.parse('2026-12-30'));

test('versions are grouped once each, and the selected route is always offered', () => {
  for (const release of releases) for (const page of release.pages) {
    const context = versionContext(page.route, releases, packages), options = versionGroups(context, releases).flatMap(group => group.options);
    assert.ok(options.some(option => option.route === page.route), page.route);
    assert.equal(new Set(options.map(option => option.label)).size, options.length, page.route);
  }
  const groups = versionGroups(versionContext('/laravel-mongo-auto-sync/', releases, packages), releases);
  assert.deepEqual(groups.map(group => group.name), ['Current', 'Previous', 'Archive']);
  assert.deepEqual(groups[0].options.map(option => option.label), [versionLabel(pinned.selectedTag)]);
});
test('a delay appears only when a newer stable release is known', () => {
  assert.equal(isBehind('v4.6.0', 'v4.7.0'), true);
  assert.equal(isBehind('v4.6.0', '4.6.0'), false);
  assert.equal(isBehind('v4.6.0', 'v5.0.0-beta.1'), false);
  assert.equal(isBehind('v4.6.0', undefined), false);
  const newer = structuredClone(fixed); newer.packages['laravel-mongo-auto-sync'].latest = 'v99.0.0';
  assert.equal(view('/laravel-mongo-auto-sync/', newer).behind, true);
  assert.equal(view('/laravel-mongo-auto-sync/3.1.1/', newer).behind, false);
});
test('page state selects what the package column shows', () => {
  const current = view('/laravel-mongo-auto-sync/');
  assert.equal(current.state, 'current'); assert.ok(current.contact); assert.ok(current.news); assert.equal(current.upgrade.local, '#upgrade-from-3-x');
  const previous = view('/laravel-mongo-auto-sync/3.1.1/');
  assert.equal(previous.state, 'previous'); assert.equal(previous.contact, null); assert.equal(previous.news, null); assert.equal(previous.upgrade.href, '/laravel-mongo-auto-sync/#upgrade-from-3-x');
  assert.equal(view('/laravel-fatture-in-cloud/').replacedBy.name, 'laravel-fatture-in-cloud-v2');
  assert.equal(view('/laravel-fatture-in-cloud-v2/').replaces.name, 'laravel-fatture-in-cloud');
  assert.equal(view('/braintree-vue3/next/').state, 'next');
});
test('install command comes from the guide', () => {
  assert.equal(installCommand('text\n```bash\ncomposer require offline-agency/a:^1.0\n```', 'offline-agency/a'), 'composer require offline-agency/a:^1.0');
  assert.equal(installCommand('composer require offline-agency/a-b', 'offline-agency/a'), null);
});
test('news expires and never predates its release', () => {
  const now = Date.parse('2026-12-30');
  assert.equal(isRecent('2026-12-16', now), true); assert.equal(isRecent('2026-01-01', now), false); assert.equal(isRecent('2027-01-01', now), false); assert.equal(isRecent(null, now), false);
});
test('grouped menu keeps every page', () => {
  const cart = releases.find(release => release.route === '/laravel-cart/v4/'), pages = [...cart.pages, { route: '/laravel-cart/v4/new-page/', title: 'New page' }].map(page => ({ text: page.title, link: page.route }));
  const groups = groupedNav('/laravel-cart/v4/', pages);
  assert.equal(groups.flatMap(group => group.pages).length, pages.length); assert.equal(groups.at(-1).title, 'More');
  assert.equal(groupedNav('/laravel-cart/v5/', [{ text: 'Usage', link: '/laravel-cart/v5/usage/' }])[0].title, 'Start');
});
test('unknown relations, stale news and missing sections are reported', () => {
  const broken = [{ name: 'offline-agency/a', selectedTag: '2.0.0', catalog: { topic: 'Data', replaces: 'offline-agency/none', news: { version: '1.0.0' }, upgrade: { target: '#gone' } } }];
  assert.equal(validateRelations(broken, () => new Set()).length, 3);
});
test('production use is optional, validated and limited to the current guide', () => {
  const listed = structuredClone(sources), entry = listed.find(item => item.name === mongo).catalog, used = [{ name: 'Example', url: 'https://example.com/', note: 'sync' }, { name: 'Other' }];
  const at = route => packageView(versionContext(route, releases, listed), listed, fixed);
  const invalid = value => { entry.usedIn = value; return validateRelations(listed, source => new Set([source.catalog.upgrade.target.slice(1)])).filter(error => error.endsWith('invalid usedIn')).length; };
  for (const value of [undefined, []]) { assert.equal(invalid(value), 0); assert.equal(at('/laravel-mongo-auto-sync/').usedIn, null); }
  for (const value of ['Example', [{}], [{ name: 'A', url: 'http://a' }], [{ name: 'A', note: '' }], [{ name: 'A', client: 'B' }]]) assert.equal(invalid(value), 1);
  assert.equal(invalid(used), 0);
  assert.deepEqual(at('/laravel-mongo-auto-sync/').usedIn, used); assert.equal(at('/laravel-mongo-auto-sync/3.1.1/').usedIn, null);
  assert.ok(homeProjects(catalog(listed).projects, listed, releases, fixed).every(card => !('usedIn' in card)));
});
test('copied Markdown has absolute links outside code', () => {
  assert.equal(markdownCopy('---\ntitle: x\n---\n\n[a](/b/)\n```md\n[a](/b/)\n```\n[c](/d/)'), '[a](https://docs.offlineagency.com/b/)\n```md\n[a](/b/)\n```\n[c](https://docs.offlineagency.com/d/)');
});
test('home cards carry relations and only known figures', () => {
  const cards = homeProjects(catalog(packages).projects, packages, releases, signals, Date.parse('2026-12-30'));
  assert.equal(cards.find(card => card.name === 'laravel-fatture-in-cloud').replacedBy.name, 'laravel-fatture-in-cloud-v2');
  assert.equal(cards.find(card => card.name === 'odps-validator').downloads, null);
  assert.equal(cards.find(card => card.name === 'laravel-bank-of-italy').recent, false);
});
test('registry relations and signals are valid', () => {
  assert.deepEqual(validateRelations(packages, source => new Set([source.catalog.upgrade.target.slice(1)])), []);
  for (const source of packages) if (signals.packages[source.name.split('/').at(-1)]) assert.equal(isBehind(signals.packages[source.name.split('/').at(-1)].latest, source.selectedTag), false, `${source.name}: signals older than the documented release`);
});
test('release lines and Laravel ranges', () => {
  assert.equal(lineOf('3.1.1'), '3.x'); assert.equal(lineOf('v0.1.8'), '0.1.x'); assert.equal(lineOf('next'), null);
  const list = ['3.1.0', '3.1.1', '4.0.0', '3.2.0-beta.1'].map(version => ({ name: 'a', version }));
  assert.equal(isLastOfLine('a', '3.1.1', list), true); assert.equal(isLastOfLine('a', '3.1.0', list), false);
  assert.equal(laravelRange(['5', '6', '7', '8']), '5 to 8'); assert.equal(laravelRange(['12', '13']), '12 / 13'); assert.equal(laravelRange(['5', '7', '8']), '5 / 7 / 8'); assert.equal(laravelRange(null), null);
});
test('a delayed guide hides the news and shows the newer release date', () => {
  const newer = structuredClone(fixed); Object.assign(newer.packages['laravel-mongo-auto-sync'], { latest: 'v99.0.0', releasedOn: '2026-12-29' });
  const delayed = view('/laravel-mongo-auto-sync/', newer);
  assert.equal(delayed.news, null); assert.equal(delayed.latest, 'v99.0.0'); assert.equal(delayed.releasedOn, '2026-12-29');
});
test('the migration link of a replaced package reaches an existing section', () => {
  const { migrate } = view('/laravel-fatture-in-cloud/').replacedBy;
  const [route, id] = migrate.split('#');
  const page = readFileSync(new URL(`..${route.replace(/\/$/, '')}.md`, import.meta.url), 'utf8');
  assert.ok(page.split('\n').some(line => /^##+ /.test(line) && line.replace(/^#+ /, '').toLowerCase().replace(/[^a-z0-9]+/g, '-') === id), migrate);
});
