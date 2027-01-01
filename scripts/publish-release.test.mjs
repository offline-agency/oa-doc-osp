import test from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';
import { publish, repin, testResult } from './publish-release.mjs';

const here = resolve(import.meta.dirname, '..'), name = 'offline-agency/example', repository = `https://github.com/${name}`;
const composer = (extra = {}) => JSON.stringify({ name, license: 'MIT', require: { php: '^8.4', 'illuminate/support': '^12.0', ...extra } });
const run = (commit, extra = {}) => ({ name: 'CI', path: '.github/workflows/ci.yml', head_sha: commit, status: 'completed', conclusion: 'success', run_number: 1, html_url: `${repository}/actions/runs/1`, ...extra });

// A one-package site next to a local package repository. No request leaves the process.
async function workspace({ aligned = true, documentation = {} }, use) {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'publish-release-'))), root = join(base, 'site'), clone = join(base, 'example');
  const put = (folder, files) => { for (const [file, text] of Object.entries(files)) { if (text === null) { rmSync(join(folder, file)); continue; } mkdirSync(dirname(join(folder, file)), { recursive: true }); writeFileSync(join(folder, file), text); } };
  const git = (...args) => execFileSync('git', ['-C', clone, '-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', '-c', 'commit.gpgsign=false', '-c', 'tag.gpgsign=false', ...args], { encoding: 'utf8' }).trim();
  const release = (tag, files) => { put(clone, files); git('add', '-A'); git('commit', '-qm', `Release ${tag}`); git('tag', tag); return git('rev-parse', 'HEAD'); };
  const json = file => JSON.parse(readFileSync(join(root, 'maintenance', file), 'utf8'));
  try {
    mkdirSync(clone); git('init', '-q'); git('remote', 'add', 'origin', `${repository}.git`);
    const versions = {}, first = release('1.0.0', {
      'composer.json': composer(), LICENSE: 'MIT', 'CHANGELOG.md': '1.0.0', 'README.md': '# Example\n', 'src/Cart.php': '<?php', 'src/Other.php': '<?php', 'tests/CartTest.php': '<?php',
      'docs/index.md': '# Example\n\n## Install\n\nSee [usage](usage.md) and [code](../src/Cart.php).\n', 'docs/usage.md': '# Usage\n\n## Add\n\nText.\n',
    });
    versions['1.0.0'] = first;
    mkdirSync(root); symlinkSync(join(here, 'node_modules'), join(root, 'node_modules'), 'dir');
    mkdirSync(join(root, 'scripts'));
    for (const file of readdirSync(join(here, 'scripts'))) if (/(?<!\.test)\.[cm]js$/.test(file)) cpSync(join(here, 'scripts', file), join(root, 'scripts', file));
    const distribution = commit => ({ registry: 'Packagist', version: '1.0.0', sourceReference: commit, distReference: commit, url: `https://repo.packagist.org/p2/${name}.json`, verifiedOn: '2026-12-01' });
    const source = {
      name, docsPage: 'example.md', route: '/example/', repository, defaultBranch: 'main', selectedTag: '1.0.0', commit: first, status: 'current-release', verifiedOn: '2026-12-01',
      composerRequirements: { php: '^8.4', 'illuminate/support': '^12.0' }, distribution: distribution(first), sourcePaths: ['CHANGELOG.md', 'composer.json', 'src/Cart.php', 'tests/CartTest.php'],
      catalog: { title: 'example', details: 'An example.', requirements: 'Laravel 12', category: 'Current projects', maintenanceStatus: 'maintained', ecosystem: 'php', topic: 'Data', news: { version: '1.0.0', text: 'Old news.' } },
      ...(aligned ? { documentation: { strategy: 'compatibility', supportStatus: 'Latest release 1.0.0.', importer: 'scripts/import-docs.mjs', docs: { path: 'docs', sitePages: 'maintenance/example-pages', additions: 'maintenance/example-additions' }, ...documentation } } : {}),
      trust: { verifiedOn: '2026-12-01', license: { spdx: 'MIT', path: 'LICENSE' }, changelog: 'CHANGELOG.md', contributing: null, security: null, workflows: null, ciResult: { status: 'passed', checkedOn: '2026-12-01', url: 'old', summary: 'Old run' } },
    };
    const page = (title, body) => `---\ntitle: ${title}\ndescription: About Example 1.0.0.\npackageVersion: '1.0.0'\nsourceCommit: ${first}\n---\n\n# ${title}\n\n${body}\n`;
    put(root, {
      'README.md': '---\ntitle: Home\nprojects: []\nprojectTypes: []\n---\n', 'maintenance/package-sources.json': JSON.stringify({ packages: [source] }, null, 2) + '\n',
      'maintenance/documentation-versions.json': JSON.stringify({ schemaVersion: 1, releases: [] }, null, 2) + '\n',
      'maintenance/package-signals.json': JSON.stringify({ packages: { example: { latest: '1.0.0', releasedOn: '2026-12-01', downloads: 5, stars: null } } }, null, 2),
      ...(aligned ? {
        'maintenance/example-pages/choosing.md': page('Choosing', `Read [Other](${repository}/blob/${first}/src/Other.php).\n\n    composer require ${name}:1.0.0`),
        'maintenance/example-additions/usage.md': page('Extra', '').replace('# Extra', '## Site section'),
      } : { 'example.md': page('Example', `Guide for 1.0.0, since 1.0.0. [Cart](${repository}/blob/${first}/src/Cart.php), [log](${repository}/blob/${first}/CHANGELOG.md), [release](${repository}/releases/tag/1.0.0).\n\n\`\`\`bash\ncomposer require ${name}:1.0.0\n\`\`\``) }),
    });
    const node = (...args) => execFileSync(process.execPath, [join(root, args[0]), ...args.slice(1)], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    node('scripts/update-docs.mjs', '--package', name, '--reference', clone, '--apply');
    const site = {
      root, clone, git, put: files => put(root, files), json, node, versions, log: [], waits: 0, requests: [],
      release(tag, files) { versions[tag] = release(tag, files); return versions[tag]; },
      github: tag => ({ tag_name: tag, published_at: '2026-12-20T10:00:00Z', draft: false, prerelease: false }), runs: commit => [run(commit)],
      packagist: () => ({ packages: { [name]: Object.entries(versions).reverse().map(([version, commit]) => ({ version, source: { reference: commit }, dist: { reference: commit }, time: '2026-12-19T10:00:00Z' })) } }),
      async fetch(url) {
        site.requests.push(url);
        const answer = url.startsWith('https://repo.packagist.org/') ? site.packagist() : url.includes('/actions/runs') ? { workflow_runs: site.runs(/head_sha=(\w+)/.exec(url)[1]) } : site.github(url.split('/').at(-1));
        return answer === undefined ? { ok: false, status: 503 } : answer === null ? { ok: false, status: 404 } : { ok: true, status: 200, json: async () => answer };
      },
      publish: (tag, extra = {}) => publish({ root, name: 'example', tag, reference: clone, date: '2026-12-30', fetch: site.fetch, wait: async () => { site.waits++; }, log: line => site.log.push(line), ...extra }),
      read: file => readFileSync(join(root, file), 'utf8'),
      files: () => Object.fromEntries(readdirSync(root, { recursive: true, withFileTypes: true }).filter(entry => entry.isFile()).map(entry => join(entry.parentPath, entry.name)).filter(file => !file.includes('node_modules')).map(file => [file.slice(root.length + 1), readFileSync(file, 'utf8')])),
      async refuses(tag, reason, extra) { const before = site.files(); await assert.rejects(site.publish(tag, extra), reason); assert.deepEqual(site.files(), before, 'a refused release must leave the site as it was'); },
    };
    await use(site);
  } finally { rmSync(base, { recursive: true, force: true }); }
}
const usage = '# Usage\n\n## Add\n\nNew text with {{ braces }}.\n\n## Remove\n';

test('an aligned patch updates the guide, the archive and every registry, once', () => workspace({}, async site => {
  const old = site.versions['1.0.0'], commit = site.release('1.0.1', { 'docs/usage.md': usage, 'CHANGELOG.md': '1.0.1', 'src/Cart.php': '<?php // changed' });
  site.git('tag', 'v1.0.0', '1.0.0');
  await site.publish('1.0.1');
  const [source] = site.json('package-sources.json').packages, versions = site.json('documentation-versions.json'), signal = site.json('package-signals.json').packages.example;
  assert.equal(source.selectedTag, '1.0.1'); assert.equal(source.commit, commit); assert.equal(source.verifiedOn, '2026-12-30');
  assert.deepEqual(source.distribution, { registry: 'Packagist', version: '1.0.1', sourceReference: commit, distReference: commit, url: `https://repo.packagist.org/p2/${name}.json`, verifiedOn: '2026-12-30' });
  assert.equal(source.catalog.news, undefined); assert.equal(source.documentation.supportStatus, 'Latest release 1.0.1.');
  assert.deepEqual(source.trust.ciResult, { status: 'passed', checkedOn: '2026-12-30', url: `${repository}/actions/runs/1`, summary: 'CI passed on the release commit' });
  assert.ok(source.sourcePaths.includes('docs/usage.md'));
  assert.deepEqual(signal, { latest: '1.0.1', releasedOn: '2026-12-20', downloads: 5, stars: null });
  const page = site.read('example/usage.md');
  assert.match(page, /<span v-pre>\{\{<\/span> braces \}\}/); assert.match(page, /## Site section/); assert.match(page, /importedFrom: "docs\/usage\.md"/);
  assert.match(site.read('versioned/example/v1/usage.md'), /permalink: \/example\/v1\/usage\//);
  const choosing = site.read('example/choosing.md');
  assert.ok(choosing.includes(`blob/${commit}/src/Other.php`) && choosing.includes(`${name}:1.0.1`) && choosing.includes('About Example 1.0.1.')); assert.ok(!choosing.includes(old));
  const line = versions.releases.find(item => item.documentationKey === 'v1'), archive = versions.releases.find(item => item.version === '1.0.0');
  assert.deepEqual(line.pinHistory.map(item => item.version), ['1.0.0']);
  assert.deepEqual(versions.releases.map(item => item.version), ['1.0.1', '1.0.0'], 'a duplicate tag is not another release');
  assert.equal(archive.archiveKind, 'generated-tag'); assert.equal(archive.commit, old); assert.ok(existsSync(join(site.root, 'versioned/example/1.0.0/index.md')));
  site.node('scripts/version-docs.mjs', '--check'); site.node('scripts/update-docs.mjs', '--check');
  const after = site.files();
  await site.publish('1.0.1', { date: '2027-01-15' });
  assert.deepEqual(site.files(), after, 'a second run must change nothing, even on a later day');
}));

test('a site-written guide moves only its version, and only when nothing it describes changed', () => workspace({ aligned: false }, async site => {
  const commit = site.release('1.0.1', { 'CHANGELOG.md': '1.0.1', 'tests/CartTest.php': '<?php // more' });
  await site.publish('1.0.1');
  const page = site.read('example.md');
  assert.match(page, /packageVersion: '1\.0\.1'/); assert.match(page, /About Example 1\.0\.1\./);
  assert.ok(page.includes(`blob/${commit}/src/Cart.php`) && page.includes('/releases/tag/1.0.1') && page.includes(`${name}:1.0.1`));
  assert.match(page, /Guide for 1\.0\.0, since 1\.0\.0\./); assert.match(site.log.join('\n'), /still name 1\.0\.0[\s\S]*example\.md: Guide for 1\.0\.0/);
  const releases = site.json('documentation-versions.json').releases;
  assert.deepEqual(releases.map(item => [item.version, !!item.archive]), [['1.0.0', false], ['1.0.1', false]]);
  assert.match(site.read('versioned/example/1.0.0/index.md'), /packageVersion: 1\.0\.0/);
  site.node('scripts/update-docs.mjs', '--check');
  const after = site.files(); await site.publish('1.0.1'); assert.deepEqual(site.files(), after);
  site.release('1.0.2', { 'src/Cart.php': '<?php // changed' });
  await site.refuses('1.0.2', /needs a review:\n- src\/Cart\.php/);
}));

test('missing pages and anchors stop the publication', () => workspace({}, async site => {
  site.release('1.0.1', { 'docs/usage.md': '# Usage\n\n## Append\n\nText.\n' });
  await site.refuses('1.0.1', /would disappear:\n- \/example\/usage\/#add/);
  site.release('1.0.2', { 'docs/usage.md': null, 'docs/index.md': '# Example\n\n## Install\n' });
  await site.refuses('1.0.2', /imported page: usage\.md/);
  site.put({ 'maintenance/example-additions/usage.md': null });
  await site.refuses('1.0.2', /would disappear:\n- \/example\/usage\//);
}));

test('site pages stop the publication when the code they describe changes', () => workspace({}, async site => {
  site.release('1.0.1', { 'src/Other.php': '<?php // changed' });
  await site.refuses('1.0.1', /choosing\.md describes, so it needs a review:\n- src\/Other\.php/);
}));

test('a new major gets its own address and keeps the previous line online', () => workspace({}, async site => {
  site.release('2.0.0', { 'docs/usage.md': '# Usage\n\n## Rewritten\n', 'composer.json': composer({ 'illuminate/support': '^13.0' }) });
  const frozen = site.read('versioned/example/v1/usage.md');
  await site.publish('2.0.0');
  const { releases, redirects } = site.json('documentation-versions.json');
  assert.deepEqual(releases.map(item => [item.route, item.version, item.supportStatus]), [['/example/v1/', '1.0.0', 'Superseded by 2.0.0.'], ['/example/v2/', '2.0.0', 'Latest release 2.0.0.']]);
  assert.equal(site.read('versioned/example/v1/usage.md'), frozen);
  assert.equal(redirects.find(item => item.route === '/example/usage/').target, '/example/v2/usage/');
  assert.equal(site.json('package-sources.json').packages[0].catalog.requirements, 'Laravel 13');
}));

test('unsafe package content never reaches the site', () => workspace({}, async site => {
  site.release('1.0.1', { 'docs/usage.md': usage + '\n<script>alert(1)</script>\n' });
  await site.refuses('1.0.1', /docs\/usage\.md cannot be published:\n- HTML or component not allowed: <script>/);
}));

test('Packagist must offer the same commit; it is asked again before stopping', () => workspace({}, async site => {
  site.release('1.0.1', { 'docs/usage.md': usage });
  const real = site.packagist;
  site.packagist = () => { const data = real(); data.packages[name] = data.packages[name].filter(item => item.version !== '1.0.1'); return data; };
  await site.refuses('1.0.1', /does not list 1\.0\.1 after 3 attempts/); assert.equal(site.waits, 2);
  site.packagist = () => { const data = real(); data.packages[name][0].source.reference = 'f'.repeat(40); return data; };
  await site.refuses('1.0.1', /points to f{40}/);
  site.packagist = () => undefined;
  await site.refuses('1.0.1', /did not answer/);
  let calls = 0; site.packagist = () => ++calls < 3 ? undefined : real();
  await site.publish('1.0.1'); assert.equal(calls, 3);
}));

test('unsuitable tags and clones are refused', () => workspace({}, async site => {
  site.release('1.1.0-rc.1', { 'docs/usage.md': usage }); site.release('0.9.0', { 'src/a.php': '' }); site.release('nightly', { 'src/b.php': '' });
  await site.refuses('1.1.0-rc.1', /prereleases/); await site.refuses('0.9.0', /already describes the later 1\.0\.0/); await site.refuses('nightly', /not a version/);
  await site.refuses('1.0.1', /not in the reference clone/); await site.refuses('v1.0.0', /already documented as 1\.0\.0/);
  site.release('1.0.2', { 'src/c.php': '' });
  site.github = tag => ({ tag_name: tag, prerelease: true }); await site.refuses('1.0.2', /draft or prerelease/);
  site.git('tag', '-f', '1.0.0'); await site.refuses('1.0.0', /the tag moved/);
  site.git('remote', 'set-url', 'origin', 'https://github.com/someone/example'); await site.refuses('1.0.2', /reference clone is/);
}));

test('dedicated importers are not bypassed', () => workspace({}, async site => {
  site.release('1.0.1', { 'docs/usage.md': usage });
  const data = site.json('package-sources.json'); data.packages[0].documentation.importer = 'scripts/import-braintree.mjs';
  site.put({ 'maintenance/package-sources.json': JSON.stringify(data, null, 2) + '\n' });
  await site.refuses('1.0.1', /dedicated importer scripts\/import-braintree\.mjs/);
}));

test('test results come only from the release commit', async () => {
  const commit = 'a'.repeat(40), result = runs => testResult({ workflow_runs: runs }, commit, '2026-12-30');
  assert.equal(result([run(commit)]).status, 'passed');
  assert.equal(result([]), null); assert.equal(testResult(null, commit, ''), null);
  assert.equal(result([run('b'.repeat(40))]), null);
  assert.equal(result([run(commit, { conclusion: 'failure' })]), null);
  assert.equal(result([run(commit), run(commit, { run_number: 2, status: 'in_progress', conclusion: null })]), null);
  assert.equal(result([run(commit), run(commit, { name: 'run-tests', path: 'tests.yml', conclusion: 'failure' })]), null);
  assert.equal(result([run(commit, { name: 'Release', path: 'release.yml' })]), null);
  await workspace({}, async site => {
    site.release('1.0.1', { 'docs/usage.md': usage }); site.runs = () => [];
    await site.publish('1.0.1');
    assert.equal(site.json('package-sources.json').packages[0].trust.ciResult, null);
  });
});

test('a newer known release and its date are never lowered', () => workspace({}, async site => {
  site.release('1.0.1', { 'docs/usage.md': usage });
  const signals = site.json('package-signals.json'); Object.assign(signals.packages.example, { latest: '1.1.0', releasedOn: '2026-12-28' });
  site.put({ 'maintenance/package-signals.json': JSON.stringify(signals, null, 2) });
  await site.publish('1.0.1');
  assert.deepEqual(site.json('package-signals.json'), signals);
}));

test('repinning keeps historical versions in prose', () => {
  const source = { name, repository, selectedTag: 'v1.0.0', commit: 'a'.repeat(40) }, next = { selectedTag: 'v1.0.1', commit: 'b'.repeat(40) };
  const text = `---\ndescription: Example 1.0.0\npackageVersion: 'v1.0.0'\nsourceCommit: ${source.commit}\n---\nSince v1.0.0. [a](${repository}/blob/v1.0.0/a) ${name}:^1.0`;
  assert.equal(repin(text, source, next), `---\ndescription: Example 1.0.1\npackageVersion: 'v1.0.1'\nsourceCommit: ${next.commit}\n---\nSince v1.0.0. [a](${repository}/blob/v1.0.1/a) ${name}:^1.0`);
  assert.throws(() => repin(text, { ...source, selectedTag: 'v2.0.0' }, next), /does not describe v2\.0\.0/);
});

test('the command line explains wrong options', () => {
  const result = spawnSync(process.execPath, [join(here, 'scripts/publish-release.mjs'), '--package', 'x'], { encoding: 'utf8' });
  assert.equal(result.status, 1); assert.match(result.stderr, /^Usage: /);
});
