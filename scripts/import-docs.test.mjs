import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { docsFolder, neutralise, pageAnchors, planImport, unsafeContent, versionPattern } from './import-docs.mjs';

const commit = 'a'.repeat(40), blob = `https://github.com/offline-agency/example/blob/${commit}`;
const source = {
  name: 'offline-agency/example', docsPage: 'example.md', route: '/example/', repository: 'https://github.com/offline-agency/example',
  selectedTag: '1.2.0', commit, verifiedOn: '2026-12-30', documentation: { strategy: 'compatibility', docs: { path: 'docs' } },
};
function plan(pages, options = {}) {
  const root = mkdtempSync(join(tmpdir(), 'docs-import-'));
  const files = new Map([...Object.keys(pages), 'LICENSE', 'src/Cart.php', 'art/logo.png', ...(options.files || [])].map(path => [path, options.modes?.[path] || '100644']));
  try { return planImport({ root, source: { ...source, ...options.source }, files, read: path => pages[path] }); } finally { rmSync(root, { recursive: true, force: true }); }
}

test('active content is refused, wherever it hides', () => {
  for (const [body, reason] of [
    ['<script>alert(1)</script>', /not allowed: <script>/],
    ['text <script setup>x</script>', /not allowed: <script/],
    ['::: tip\n<script>alert(1)</script>\n:::', /not allowed: <script>/],
    ['- item\n\n  <style>a{}</style>', /not allowed: <style>/],
    ['<img src=x onerror=alert(1)>', /not allowed: <img/],
    ['<a href="javascript:alert(1)">x</a>', /not allowed: <a href/],
    ['<iframe src="https://example.com"></iframe>', /not allowed: <iframe/],
    ['<details open @click="x">', /not allowed: <details open/],
    ['<GuideSearch />', /not allowed: <GuideSearch/],
    ['<component is="script"></component>', /not allowed: <component/],
    ['<Teleport to="body">x</Teleport>', /not allowed: <Teleport/],
    ['<!-- a --!> <script>x</script> -->', /not allowed/],
    ['@[code](../../.env)', /file inclusion/],
    ['::: code-tabs\n:::', /unknown box/],
    ['::: tip {{ secret }}\n:::', /plain text/],
    ['::: tip\n```js\n:::\n<script>x</script>', /inside a code block/],
    ['```js :no-v-pre\n{{ x }}\n```', /cannot enable templates/],
  ]) assert.match(unsafeContent(neutralise(body)).join('\n'), reason, body);
});

test('Markdown, known boxes and code samples are accepted', () => {
  assert.deepEqual(unsafeContent(neutralise([
    '# Title', '', '<a id="old"></a>', '', '::: warning Careful', 'Text with <kbd>Ctrl</kbd>.', ':::', '', '<!-- example:start -->', '',
    '```vue', '<script setup>x</script>', '<Foo>{{ x }}</Foo>', '```', '', '| a | b |', '| --- | --- |', '| `Array<string>` | `{{ y }}` |',
  ].join('\n'))), []);
});

test('template braces are shown in prose and untouched in code and links', () => {
  assert.equal(neutralise('Use {{ name }} and `{{ code }}`.'), 'Use <span v-pre>{{</span> name }} and `{{ code }}`.');
  assert.equal(neutralise('```\n{{ x }}\n```\n\n{{ y }}'), '```\n{{ x }}\n```\n\n<span v-pre>{{</span> y }}');
  assert.equal(neutralise('[a](https://example.com/{{id}})'), '[a](https://example.com/{{id}})');
  assert.deepEqual(unsafeContent(neutralise('## Say {{ hi }}\n\n- {{ a }}\n- **{{ b }}**')), []);
  // Forms that only become braces after rendering cannot be rewritten safely, so they stop the import.
  for (const body of ['{\\{ x }}', '&#123;{ x }}', '\\`{{ x }}\\`']) assert.match(unsafeContent(neutralise(body)).join(), /could not be neutralised/, body);
});

test('pages get site metadata, one title and links that work on the site', () => {
  const { outputs, evidence } = plan({
    'docs/README.md': '# Example\n\n[Use](usage.md#first), [code `Cart`](../src/Cart.php), [`Cart`](../src/Cart.php), [src](../src) and [web](https://example.com)\n\n![Logo](../art/logo.png)\n\n```md\n[kept](usage.md)\n```\n\n[ref]: guide/setup.md\n',
    'docs/usage.md': '---\ndescription: From the package.\nlayout: Evil\n---\n# Usage\n\n## First\n\nBack [home](./README.md), [here](#first)\n\n# Second\n\n## Deep\n',
    'docs/guide/setup.md': '# Setup\n',
  });
  assert.deepEqual(outputs.map(item => item.path), ['example.md', 'example/guide/setup.md', 'example/usage.md']);
  const [home, , usage] = outputs.map(item => item.text);
  assert.match(home, /^---\ntitle: "Example"\ndescription: "Example 1\.2\.0: Example\."\npackageVersion: "1\.2\.0"\nsourceCommit: a{40}\nimportedFrom: "docs\/README\.md"\npermalink: \/example\/\n---\n\n# Example\n/);
  assert.ok(home.includes(`[Use](/example/usage/#first), [code \`Cart\`](${blob}/src/Cart.php), [\`Cart\`](${blob}/src/Cart.php), [src](https://github.com/offline-agency/example/tree/${commit}/src) and [web](https://example.com)`));
  assert.ok(home.includes(`![Logo](https://raw.githubusercontent.com/offline-agency/example/${commit}/art/logo.png)`));
  assert.ok(home.includes('[kept](usage.md)') && home.includes('[ref]: /example/guide/setup/'));
  assert.match(usage, /description: "From the package\."/); assert.doesNotMatch(usage, /Evil/);
  assert.match(usage, /\[home\]\(\/example\/\), \[here\]\(\/example\/usage\/#first\)\n\n## Second\n\n### Deep/);
  assert.deepEqual([...pageAnchors(usage)], ['usage', 'first', 'second', 'deep']);
  assert.deepEqual(evidence.linkedFiles, ['LICENSE', 'art/logo.png', 'src/', 'src/Cart.php']);
});

test('files and links outside the documentation are refused', () => {
  const home = { 'docs/index.md': '# Example\n' };
  assert.throws(() => plan({ 'docs/index.md': '# Example\n\n[x](../../secret.md)' }), /outside the repository/);
  assert.throws(() => plan({ 'docs/index.md': '# Example\n\n[x](gone.md)' }), /missing file: gone\.md/);
  assert.throws(() => plan({ ...home, 'docs/link.md': '/etc/passwd' }, { modes: { 'docs/link.md': '120000' } }), /symbolic links/);
  assert.throws(() => plan({ ...home, 'docs/v1/index.md': '# Old\n' }), /version address/);
  assert.throws(() => plan({ 'docs/usage.md': '# Usage\n' }), /no index\.md or README\.md/);
  assert.throws(() => plan({ 'docs/index.md': 'No title' }), /missing H1/);
  for (const path of ['../other', '/etc', '.', 'docs/../..']) assert.throws(() => docsFolder({ ...source, documentation: { docs: { path } } }), /inside the package/);
  assert.equal(docsFolder({ ...source, selectedTag: '5.1.0', documentation: { docs: { path: 'docs/v{major}/' } } }), 'docs/v5');
});

test('versions are matched as whole numbers', () => {
  assert.equal('4.3.0, v4.3.0, 14.3.0, 4.3.0.1, 4.3.0-rc and 4.3.0.'.replace(versionPattern('v4.3.0'), 'X'), 'X, X, 14.3.0, 4.3.0.1, 4.3.0-rc and X.');
});
