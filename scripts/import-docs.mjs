// Common importer for packages that keep their guide in the repository's docs folder.
// It reads Markdown at the pinned commit only; --check needs neither Git nor network.
// Configured per package in package-sources.json:
//   "documentation": { "importer": "scripts/import-docs.mjs", "docs": {
//     "path": "docs/v{major}",       folder in the package; its index.md or README.md is the landing page
//     "exclude": ["recipes/"],       optional: linked on GitHub instead of imported
//     "sitePages": "maintenance/x",  optional: whole pages written for this site
//     "additions": "maintenance/y"   optional: sections appended to the imported page of the same name
//   } }
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { dirname, posix, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import matter from 'gray-matter';
import footnote from 'markdown-it-footnote';
import { createMarkdown } from 'vuepress/markdown';
const { documentationKey, parseVersion } = createRequire(import.meta.url)('./documentation-versions.cjs');

export const IMPORTER = 'scripts/import-docs.mjs';
const hash = value => createHash('sha256').update(value).digest('hex');
const slugOf = source => source.name.split('/')[1];
const evidenceFile = source => `maintenance/evidence/${slugOf(source)}-import.json`;
const fixtureFolder = source => `maintenance/fixtures/${slugOf(source)}/import-source`;

// The site's own parser, without the Vue block extraction that would hide <script> from the checks.
const md = createMarkdown({ sfc: false, importCode: false, assets: false, links: false }).use(footnote);
const CONTAINERS = ['tip', 'info', 'note', 'important', 'warning', 'caution', 'danger', 'details', 'right', 'theorem'];
const containerLine = /^[\s>]*:{3,}\s*(\S*)\s*(.*?)\s*$/;
const parse = body => md.parse(body, { frontmatter: {} });
const flat = tokens => tokens.flatMap(token => [token, ...(token.children || [])]);

// Line ranges of code blocks, as the parser sees them.
function codeLines(lines) {
  const code = new Set();
  for (const token of parse(lines.map(line => containerLine.test(line) ? '' : line).join('\n'))) if (['fence', 'code_block'].includes(token.type)) for (let line = token.map[0]; line < token.map[1]; line++) code.add(line);
  return code;
}

// Applies a change to prose only: never inside code blocks or inline code.
function mapProse(body, change) {
  const lines = body.split('\n'), code = codeLines(lines), output = [];
  for (let start = 0; start < lines.length;) {
    let end = start;
    while (end < lines.length && code.has(end) === code.has(start)) end++;
    const text = lines.slice(start, end).join('\n');
    output.push(code.has(start) ? text : text.split(/(`+[^`\n]*?`+)/).map((part, index) => index % 2 ? part : change(part)).join(''));
    start = end;
  }
  return output.join('\n');
}

const COMMENT = /<!--(?!-?>)(?:(?!--!?>|<!--)[\s\S])*-->/g;
// Plain formatting without attributes, plus named anchors. Everything else is active or a component.
const SAFE_TAG = /^(?:<\/?(?:br|kbd|sub|sup|details|summary)\s*\/?>|<a (?:id|name)="[\w.-]+"\s*\/?>|<\/a>|<span v-pre>|<\/span>)$/;

// Returns why a page cannot be published; an empty list means only Markdown and known boxes.
export function unsafeContent(body) {
  const errors = [], lines = body.split('\n'), code = codeLines(lines);
  lines.forEach((line, index) => {
    if (code.has(index)) {
      // The site closes a box at the first ":::" even inside a code block; the rest would escape these checks.
      if (containerLine.test(line)) errors.push(`line ${index + 1}: box marker inside a code block`);
      return;
    }
    if (/^[\s>]*@\[code/.test(line)) errors.push(`line ${index + 1}: file inclusion is not allowed: ${line.trim()}`);
    const box = containerLine.exec(line);
    if (box?.[1] && !CONTAINERS.includes(box[1])) errors.push(`line ${index + 1}: unknown box "${box[1]}"`);
    if (box && /[<{]/.test(box[2])) errors.push(`line ${index + 1}: box titles must be plain text`);
  });
  // Container lines are blanked so their content is parsed as the site parses it.
  const text = lines.map((line, index) => !code.has(index) && containerLine.test(line) ? '' : line).join('\n');
  for (const token of flat(parse(text))) {
    if (token.type === 'fence' && /:no-v-pre\b/.test(token.info)) errors.push(`line ${token.map[0] + 1}: code blocks cannot enable templates`);
    if (!['html_block', 'html_inline'].includes(token.type)) continue;
    const rest = token.content.replace(COMMENT, '');
    for (const tag of rest.match(/<[^>]*>?/g) || []) if (!SAFE_TAG.test(tag)) errors.push(`HTML or component not allowed: ${tag.slice(0, 80).trim()}`);
  }
  if (!errors.length) {
    const visible = md.render(text, { frontmatter: {} }).replace(COMMENT, '').replace(/<(pre|code|span) v-pre[^>]*>[\s\S]*?<\/\1>/g, '').replace(/<[^>]*>/g, '');
    if (visible.includes('{{')) errors.push('a template expression {{ }} could not be neutralised; put it in a code block');
  }
  return errors;
}

// VuePress compiles Markdown as a Vue template: braces in prose are shown, never evaluated.
export const neutralise = body => mapProse(body, text => text.replace(/(\]\((?:<[^>\n]*>|[^\s)]*))|\{\{/g, (match, link) => link || '<span v-pre>{{</span>'));

// "4.3.0" as a whole version, with or without its v.
export const versionPattern = version => new RegExp(`(?<![\\w.-])v?${version.replace(/^v/, '').replaceAll('.', '\\.')}(?![\\w-]|\\.\\d)`, 'g');

export function pageAnchors(markdown) {
  const anchors = new Set();
  for (const token of flat(parse(matter(markdown).content))) {
    if (token.type === 'heading_open' && token.attrGet('id')) anchors.add(token.attrGet('id'));
    if (['html_block', 'html_inline'].includes(token.type)) for (const match of token.content.matchAll(/\b(?:id|name)=["']([^"']+)["']/g)) anchors.add(match[1]);
  }
  return anchors;
}

export const docsFolder = source => {
  const path = source.documentation?.docs?.path?.replace('{major}', String(parseVersion(source.selectedTag)?.major)).replace(/\/$/, '');
  if (!path || path !== posix.normalize(path) || /^(?:\/|\.\.|\.$)/.test(path)) throw new Error(`${source.name}: documentation.docs.path must be a folder inside the package`);
  return path;
};

// Every file of the pinned commit: path -> git mode.
export function treeFiles(reference, commit) {
  const list = execFileSync('git', ['-C', reference, 'ls-tree', '-r', '-z', '--full-tree', commit], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return new Map(list.split('\0').filter(Boolean).map(line => { const [info, path] = line.split('\t'); return [path, info.slice(0, 6)]; }));
}

function siteMarkdown(root, folder) {
  if (!folder) return new Map();
  if (!folder.startsWith('maintenance/') || folder.includes('..')) throw new Error(`Site-owned pages must live in maintenance/: ${folder}`);
  return new Map(readdirSync(resolve(root, folder)).filter(name => name.endsWith('.md')).sort().map(name => [name, readFileSync(resolve(root, folder, name), 'utf8')]));
}

// Pages this site already has for the package and that no import produced, such as historical archives.
function existingPages(root, source) {
  const slug = slugOf(source), pages = new Map();
  const add = file => pages.set(file, matter(readFileSync(resolve(root, file), 'utf8')).data);
  if (existsSync(resolve(root, source.docsPage))) add(source.docsPage);
  if (existsSync(resolve(root, slug))) for (const file of readdirSync(resolve(root, slug), { recursive: true })) if (file.endsWith('.md')) add(`${slug}/${file}`);
  return pages;
}

function selectGuides(source, files) {
  const folder = docsFolder(source), exclude = source.documentation.docs.exclude || [], guides = new Map();
  for (const [path, mode] of files) {
    if (!path.startsWith(folder + '/') || !path.endsWith('.md')) continue;
    const name = path.slice(folder.length + 1);
    if (exclude.some(item => item.endsWith('/') ? name.startsWith(item) : name === item)) continue;
    if (mode === '120000') throw new Error(`${path}: symbolic links are not imported`);
    if (!/^(?:[A-Za-z0-9][\w-]*\/)*[A-Za-z0-9][\w.-]*\.md$/.test(name)) throw new Error(`${path}: unsupported page name`);
    const page = /^(?:index|README)\.md$/.test(name) ? '' : name.replace(/\/(?:index|README)\.md$/, '.md').replace(/\.md$/, '');
    if (/^v?\d+(?:\.\d+)*(?:\/|$)/.test(page)) throw new Error(`${path}: the page name collides with a version address`);
    if ([...guides.values()].includes(page)) throw new Error(`${path}: two files produce the same page`);
    guides.set(path, page);
  }
  if (![...guides.values()].includes('')) throw new Error(`${source.name}: ${folder} has no index.md or README.md at ${source.selectedTag}`);
  return guides;
}

// Pure planning step: nothing is written. `files` lists the pinned tree, `read` returns one of its files.
export function planImport({ root, source, files, read, sitePages, additions }) {
  const slug = slugOf(source), { repository, commit, selectedTag: version } = source;
  sitePages ||= siteMarkdown(root, source.documentation.docs.sitePages);
  additions ||= siteMarkdown(root, source.documentation.docs.additions);
  const guides = selectGuides(source, files), linked = new Set(), existing = existingPages(root, source);
  const prior = existsSync(resolve(root, evidenceFile(source))) ? JSON.parse(readFileSync(resolve(root, evidenceFile(source)), 'utf8')) : null;
  const pageFile = page => page ? `${slug}/${page}.md` : source.docsPage;
  const pageRoute = page => source.route + (page ? page + '/' : '');
  function target(from, value, image) {
    const raw = value.replace(/^<|>$/g, '');
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(raw) || !raw) return value;
    const [address, fragment] = raw.split('#'), path = decodeURI(address.split('?')[0]), anchor = fragment === undefined ? '' : '#' + fragment;
    const file = (path ? posix.normalize(path.startsWith('/') ? path.slice(1) : posix.join(posix.dirname(from), path)) : from).replace(/\/$/, '');
    if (file.startsWith('..')) throw new Error(`${from}: link outside the repository: ${raw}`);
    if (guides.has(file)) return pageRoute(guides.get(file)) + anchor;
    const isFile = files.has(file);
    if (!isFile && ![...files.keys()].some(item => item.startsWith(file + '/'))) throw new Error(`${from}: link to a missing file: ${raw}`);
    const index = ['index.md', 'README.md'].map(name => `${file}/${name}`).find(name => guides.has(name));
    if (index) return pageRoute(guides.get(index)) + anchor;
    linked.add(isFile ? file : file + '/');
    return (image ? repository.replace('https://github.com/', 'https://raw.githubusercontent.com/') + `/${commit}` : `${repository}/${isFile ? 'blob' : 'tree'}/${commit}`) + `/${encodeURI(file)}${anchor}`;
  }
  const links = (from, body) => mapProse(body, text => text
    .replace(/(!\[[^\]\n]*)?\]\((<[^>\n]*>|[^\s)]+)/g, (match, image, value) => `${image || ''}](${target(from, value, !!image)}`)
    .replace(/^(\s{0,3}\[(?!\^)[^\]\n]+\]:\s*)(\S+)/gm, (match, head, value) => head + target(from, value, false)));
  const outputs = [], inputs = [];
  const landingTitle = () => outputs.find(item => item.path === source.docsPage)?.title;
  const licence = [...files.keys()].find(path => /^licen[sc]e(?:\.\w+)?$/i.test(path));
  if (licence) linked.add(licence);
  for (const [path, page] of [...guides].sort((a, b) => a[1] < b[1] ? -1 : 1)) {
    const raw = read(path), upstream = matter(raw.replace(/\r\n?/g, '\n')), file = pageFile(page);
    const errors = unsafeContent(neutralise(upstream.content));
    if (errors.length) throw new Error(`${path} cannot be published:\n- ${errors.join('\n- ')}`);
    let body = neutralise(links(path, upstream.content));
    const heading = parse(body).findIndex(token => token.type === 'heading_open' && token.tag === 'h1');
    if (heading < 0) throw new Error(`${path}: missing H1 title`);
    const title = parse(body)[heading + 1].children.filter(token => ['text', 'code_inline'].includes(token.type)).map(token => token.content).join('').trim();
    body = singleHeading(body);
    const addition = additions.get(posix.basename(file)) && matter(additions.get(posix.basename(file))).content.trim();
    const known = prior?.outputs.find(item => item.path === file)?.description || existing.get(file)?.description;
    const knownVersion = prior?.documentation.packageVersion || existing.get(file)?.packageVersion;
    const kept = known && knownVersion && String(knownVersion) !== version ? known.replace(versionPattern(String(knownVersion)), version) : known;
    const description = (typeof upstream.data.description === 'string' && upstream.data.description.trim()) || kept || `${landingTitle() || title} ${version}: ${title}.`;
    const front = ['---', `title: ${JSON.stringify(title)}`, `description: ${JSON.stringify(description)}`, `packageVersion: ${JSON.stringify(version)}`, `sourceCommit: ${commit}`, `importedFrom: ${JSON.stringify(path)}`, `permalink: ${pageRoute(page)}`, '---', ''];
    const origin = `Imported from [${path}](${repository}/blob/${commit}/${path}) at \`${commit}\` (release \`${version}\`).${licence ? ` Upstream [${source.trust?.license?.spdx || 'license'} license](${repository}/blob/${commit}/${licence}).` : ''}`;
    const text = [front.join('\n'), body.trim(), ...(addition ? [addition] : []), '---', origin].join('\n\n').replace('---\n\n\n', '---\n\n') + '\n';
    if (existing.has(file) && !existing.get(file).sourceCommit) throw new Error(`${path}: ${file} is a page of this site; rename the page in the package`);
    inputs.push({ path, text: raw });
    outputs.push({ path: file, sourcePath: path, title, description, text });
  }
  for (const name of additions.keys()) if (!outputs.some(item => posix.basename(item.path) === name)) throw new Error(`Site addition without an imported page: ${name}`);
  for (const [name, text] of sitePages) {
    const { data } = matter(text), file = `${slug}/${name}`;
    if (outputs.some(item => item.path === file)) throw new Error(`Site page and package page have the same address: ${name}`);
    if (String(data.packageVersion) !== version || data.sourceCommit !== commit) throw new Error(`${name}: site page describes another release`);
    outputs.push({ path: file, sitePage: true, title: data.title, description: data.description, text });
  }
  const evidence = {
    schemaVersion: 1, verifiedOn: source.verifiedOn, repository, commit,
    documentation: { key: documentationKey(version, source.documentation.strategy || 'exact'), packageVersion: version, folder: docsFolder(source) },
    inputs: inputs.map(item => ({ path: item.path, sha256: hash(item.text) })),
    linkedFiles: [...linked].sort(),
    outputs: outputs.map(({ path, sourcePath, description, text }) => ({ path, ...(sourcePath ? { sourcePath, description } : { sitePage: true }), sha256: hash(text) })),
  };
  return { inputs, outputs, evidence, removed: (prior?.outputs || []).map(item => item.path).filter(path => !outputs.some(item => item.path === path)) };
}

// The layout expects one H1; later ones go down a level with everything below them. Heading IDs do not change.
function singleHeading(body) {
  const headings = parse(body).filter(token => token.type === 'heading_open' && !token.level && token.markup.startsWith('#'));
  if (headings.filter(token => token.tag === 'h1').length < 2) return body;
  const lines = body.split('\n');
  for (const token of headings.slice(headings.findIndex(token => token.tag === 'h1') + 1)) if (token.tag !== 'h6') lines[token.map[0]] = '#' + lines[token.map[0]].trimStart();
  return lines.join('\n');
}

export function writeImport(root, source, plan) {
  const put = (file, text) => { mkdirSync(dirname(resolve(root, file)), { recursive: true }); writeFileSync(resolve(root, file), text); };
  rmSync(resolve(root, fixtureFolder(source)), { recursive: true, force: true });
  for (const { path, text } of plan.inputs) put(`${fixtureFolder(source)}/${path}`, text);
  for (const { path, text } of plan.outputs) put(path, text);
  for (const path of plan.removed) rmSync(resolve(root, path), { force: true });
  put(evidenceFile(source), JSON.stringify(plan.evidence, null, 2) + '\n');
}

function checkImport(root, source) {
  const path = evidenceFile(source);
  if (!existsSync(resolve(root, path))) throw new Error(`${source.name}: never imported; run with --reference`);
  const evidence = JSON.parse(readFileSync(resolve(root, path), 'utf8'));
  if (evidence.commit !== source.commit || evidence.documentation.packageVersion !== source.selectedTag) throw new Error(`${source.name}: release changed; run again with --reference`);
  const frozen = file => readFileSync(resolve(root, fixtureFolder(source), file), 'utf8');
  for (const input of evidence.inputs) if (hash(frozen(input.path)) !== input.sha256) throw new Error(`Imported source changed: ${input.path}`);
  const files = new Map([...evidence.inputs.map(input => input.path), ...evidence.linkedFiles].map(file => [file, '100644']));
  const plan = planImport({ root, source, files, read: frozen });
  for (const { path: file, text } of plan.outputs) if (!existsSync(resolve(root, file)) || readFileSync(resolve(root, file), 'utf8') !== text) throw new Error(`Outdated import: ${file}`);
  if (JSON.stringify(plan.evidence) !== JSON.stringify(evidence)) throw new Error(`Outdated import record: ${path}`);
  return plan;
}

export const readFrom = (reference, commit) => path => execFileSync('git', ['-C', reference, 'show', `${commit}:${path}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const root = resolve(import.meta.dirname, '..'), args = process.argv.slice(2);
  const option = name => { const index = args.indexOf(name); return index < 0 ? null : args[index + 1]; };
  const check = args.includes('--check'), reference = option('--reference'), name = option('--package');
  if (check === !!reference) throw new Error('Usage: node scripts/import-docs.mjs --package NAME (--reference CLONE | --check)');
  const source = JSON.parse(readFileSync(resolve(root, 'maintenance/package-sources.json'), 'utf8')).packages.find(item => item.name === name || slugOf(item) === name);
  if (source?.documentation?.importer !== IMPORTER) throw new Error(`${name}: not configured for the common importer`);
  if (check) console.log(`Verified ${checkImport(root, source).outputs.length} ${slugOf(source)} pages imported from ${source.selectedTag}.`);
  else {
    const plan = planImport({ root, source, files: treeFiles(resolve(reference), source.commit), read: readFrom(resolve(reference), source.commit) });
    writeImport(root, source, plan);
    console.log(`Imported ${plan.inputs.length} pages from ${docsFolder(source)} at ${source.selectedTag}; ${plan.outputs.length - plan.inputs.length} site pages kept.`);
  }
}
