// Moves one package guide to a published release:
//   node scripts/publish-release.mjs --package NAME --tag TAG --reference CLONE
// Everything is checked before the first write. Running it again changes nothing.
// It never commits, pushes or publishes; run docs:verify and review the diff afterwards.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import matter from 'gray-matter';
import { updateHistory } from './content-history.mjs';
import { IMPORTER, docsFolder, pageAnchors, planImport, readFrom, treeFiles, versionPattern } from './import-docs.mjs';
import { expandPackagist, trustFor } from './release-facts.mjs';
import { laravelLines } from './site-metadata.mjs';
const { compareVersions, documentationKey, parseVersion } = createRequire(import.meta.url)('./documentation-versions.cjs');

const ATTEMPTS = 3, PAUSE = 30000;
const slugOf = source => source.name.split('/')[1];
const strategyOf = source => source.documentation?.strategy || 'exact';
const plain = version => version.replace(/^v/, '');

// null: the address does not exist. undefined: no usable answer.
async function json(fetch, url) {
  try {
    const response = await fetch(url, { headers: { 'User-Agent': 'docs-release-publisher', Accept: 'application/json' }, signal: AbortSignal.timeout(20000) });
    if (response.status === 404) return null;
    return response.ok ? await response.json() : undefined;
  } catch { return undefined; }
}

// The version must be installable from Packagist and point to the tagged commit.
export async function packagistRelease(name, tag, commit, { fetch, wait }) {
  const url = `https://repo.packagist.org/p2/${name}.json`;
  let problem;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    if (attempt > 1) await wait(PAUSE);
    const data = await json(fetch, url);
    const entry = data && expandPackagist(data).find(item => plain(item.version) === plain(tag));
    if (!data) problem = 'Packagist did not answer';
    else if (!entry) problem = `Packagist does not list ${tag}`;
    else if (entry.source?.reference !== commit || entry.dist?.reference !== commit) problem = `Packagist ${entry.version} points to ${entry.source?.reference || 'no commit'}, not to ${commit}`;
    else return { data, entry, url };
  }
  throw new Error(`${name} ${tag}: ${problem} after ${ATTEMPTS} attempts. Nothing was changed.`);
}

// "Tests passed" needs every test workflow to have passed on the release commit itself.
export function testResult(data, commit, date) {
  const latest = new Map();
  for (const run of data?.workflow_runs || []) {
    if (run.head_sha !== commit || !/(?:^|[^a-z])(?:ci|tests?|pest|phpunit)(?:[^a-z]|$)/i.test(`${run.name} ${run.path?.split('/').at(-1) || ''}`)) continue;
    if (!latest.has(run.path) || run.run_number > latest.get(run.path).run_number) latest.set(run.path, run);
  }
  const runs = [...latest.values()];
  if (!runs.length || runs.some(run => run.status !== 'completed' || run.conclusion !== 'success')) return null;
  return { status: 'passed', checkedOn: date, url: runs[0].html_url, summary: `${runs.map(run => run.name).join(', ')} passed on the release commit` };
}

// Files of the package that a page links at the documented release.
export function linkedFiles(text, repository, references) {
  const found = new Set();
  for (const match of text.matchAll(/https:\/\/github\.com\/([^/\s]+\/[^/\s]+)\/(?:blob|tree|raw)\/([^/\s)"'#]+)\/([^\s)"'#?]+)/g)) if (repository === `https://github.com/${match[1]}` && references.includes(match[2])) found.add(decodeURI(match[3]).replace(/\/$/, ''));
  return found;
}
const touches = (changed, linked) => changed.filter(file => [...linked].some(item => file === item || file.startsWith(item + '/')));

// Moves a page written for this site to another release: provenance, pinned links and exact install commands.
export function repin(text, source, next) {
  const { data } = matter(text);
  if (String(data.packageVersion) !== source.selectedTag || data.sourceCommit !== source.commit) throw new Error(`${source.name}: a site page does not describe ${source.selectedTag}`);
  const address = source.repository.replaceAll('.', '\\.'), old = source.selectedTag.replaceAll('.', '\\.');
  const [, front, body] = /^(---\n[\s\S]*?\n---\n)([\s\S]*)$/.exec(text);
  const links = value => value.replaceAll(source.commit, next.commit).replace(new RegExp(`(${address}/(?:releases/tag|blob|tree)/)${old}(?=[/)#"'\\s])`, 'g'), `$1${next.selectedTag}`);
  return links(front).replace(/^(packageVersion|description):.*$/gm, line => line.replace(versionPattern(source.selectedTag), found => found.startsWith('v') ? 'v' + plain(next.selectedTag) : plain(next.selectedTag)))
    + links(body).replace(new RegExp(`(composer require (?:--\\S+ )?${source.name}:)${old}(?![\\w.-])`, 'g'), `$1${next.selectedTag}`);
}

function nextSource(source, { tag, commit, date, files, read, distribution, ci }) {
  const published = source.selectedTag === tag;
  const next = structuredClone(source), hash = path => createHash('sha256').update(read(path)).digest('hex');
  if (published && source.commit === commit) { if (ci !== undefined) next.trust = { ...next.trust, ciResult: sameResult(source.trust?.ciResult, ci) }; return next; }
  const moved = value => JSON.parse(JSON.stringify(value).replaceAll(source.commit, commit).replaceAll(`/tag/${source.selectedTag}`, `/tag/${tag}`));
  Object.assign(next, { selectedTag: tag, commit, verifiedOn: date, distribution });
  if (files.has('composer.json')) {
    const requirements = JSON.parse(read('composer.json')).require || {}, label = lines => lines && `Laravel ${lines.join(' / ')}`;
    if (source.catalog?.requirements && label(laravelLines(source.composerRequirements)) === source.catalog.requirements) next.catalog.requirements = label(laravelLines(requirements)) || source.catalog.requirements;
    if (source.composerRequirements) next.composerRequirements = requirements;
  }
  if (source.packageManifest) { const { name, version, engines = null } = JSON.parse(read('package.json')); next.packageManifest = { name, version, engines }; }
  if (source.manifestFiles) next.manifestFiles = Object.fromEntries(Object.keys(source.manifestFiles).map(path => [path, { sha256: hash(path) }]));
  if (source.sourceLinks) next.sourceLinks = moved(source.sourceLinks);
  const docs = source.documentation?.importer === IMPORTER ? [...files.keys()].filter(path => path.startsWith(docsFolder(next) + '/')) : [];
  next.sourcePaths = [...new Set([...source.sourcePaths.filter(path => files.has(path)), ...docs])].sort();
  if (next.documentation) {
    delete next.documentation.discoveryEvidence;
    if (next.documentation.provenanceDate) next.documentation.provenanceDate = date;
    next.documentation.supportStatus = next.documentation.supportStatus?.replace(versionPattern(source.selectedTag), tag);
  }
  if (source.trust) {
    const { license, changelog, contributing, security, workflows } = source.trust;
    next.trust = { ...next.trust, verifiedOn: date, ...trustFor(files, [].concat(files.has('composer.json') ? JSON.parse(read('composer.json')).license || [] : []).join(' OR ') || license?.spdx), ciResult: ci || null };
    next.trust.releases = { ...source.trust.releases, [source.selectedTag]: { license, changelog, contributing, security, workflows, ...source.trust.releases?.[source.selectedTag] } };
  }
  if (next.catalog?.news && next.catalog.news.version !== tag) delete next.catalog.news;
  const oldKey = documentationKey(source.selectedTag, strategyOf(source)), key = documentationKey(tag, strategyOf(source));
  if (oldKey !== key && next.catalog) {
    if (next.catalog.seoTitle) next.catalog.seoTitle = next.catalog.seoTitle.replace(new RegExp(`\\b${oldKey.replaceAll('.', '\\.')}\\b`), key);
    if (next.catalog.upgrade) next.catalog.upgrade.target = next.catalog.upgrade.target.replace(`${source.route}${oldKey}/`, `${source.route}${key}/`);
  }
  return next;
}
// A second reading of the same run keeps its date.
const sameResult = (old, result) => old && result && old.url === result.url ? old : result;

function releasePages(root, source) {
  const slug = slugOf(source), files = [source.docsPage];
  if (existsSync(resolve(root, slug))) files.push(...readdirSync(resolve(root, slug), { recursive: true }).filter(file => file.endsWith('.md')).map(file => `${slug}/${file}`).sort());
  return new Map(files.map(file => [file, readFileSync(resolve(root, file), 'utf8')]).filter(([, text]) => matter(text).data.sourceCommit === source.commit));
}

// Pages and anchors that readers may have bookmarked and that the new text no longer has.
export function lostAddresses(before, after, source) {
  const lost = [], route = file => file === source.docsPage ? source.route : `/${file.replace(/\.md$/, '')}/`;
  for (const [file, text] of before) {
    if (!after.has(file)) { if (!source.documentation?.topicAliases?.[route(file).slice(source.route.length, -1)]) lost.push(route(file)); continue; }
    const anchors = pageAnchors(after.get(file));
    for (const anchor of pageAnchors(text)) if (!anchors.has(anchor)) lost.push(`${route(file)}#${anchor}`);
  }
  return lost;
}

export async function publish({ root, name, tag, reference, date = new Date().toISOString().slice(0, 10), fetch = globalThis.fetch, wait = ms => new Promise(done => setTimeout(done, ms)), log = console.log }) {
  root = realpathSync(root);
  const path = file => resolve(root, file), load = file => JSON.parse(readFileSync(path(file), 'utf8'));
  const save = (file, value) => { const old = readFileSync(path(file), 'utf8'); writeFileSync(path(file), JSON.stringify(value, null, 2) + (old.endsWith('\n') ? '\n' : '')); };
  const manifest = load('maintenance/package-sources.json');
  const source = manifest.packages.find(item => item.name === name || item.name.split('/')[1] === name);
  if (!source) throw new Error(`Unknown package: ${name}`);
  const stop = reason => { throw new Error(`${source.name} ${tag}: ${reason}. Nothing was changed.`); };
  if (source.status !== 'current-release' || !source.selectedTag) stop('only maintained packages with a documented release are automatic');
  const parsed = parseVersion(tag);
  if (!parsed) stop('the tag is not a version number');
  if (parsed.prerelease.length) stop('prereleases are not published');
  const order = compareVersions(tag, source.selectedTag);
  if (order < 0) stop(`the guide already describes the later ${source.selectedTag}`);
  if (order === 0 && tag !== source.selectedTag) stop(`the same version is already documented as ${source.selectedTag}`);
  const importer = source.documentation?.importer;
  if (importer && importer !== IMPORTER) stop(`the guide uses the dedicated importer ${importer}, reviewed for one release at a time; move it to ${IMPORTER} first`);
  if (source.registryCheck || source.lockfile || source.releaseAssets) stop('its registry, lockfile or release assets need a manual check');

  const clone = resolve(reference), git = (...parameters) => execFileSync('git', ['-C', clone, ...parameters], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const attempt = (reason, ...parameters) => { try { return git(...parameters); } catch { return stop(reason); } };
  const origin = attempt('the reference clone has no origin', 'remote', 'get-url', 'origin').replace(/^git@github\.com:/, 'https://github.com/').replace(/^https:\/\/[^@/]+@/, 'https://').replace(/\/$/, '').replace(/\.git$/, '');
  if (origin.toLowerCase() !== source.repository.toLowerCase()) stop(`the reference clone is ${origin}, not ${source.repository}`);
  if (git('rev-parse', '--is-shallow-repository') === 'true') stop('the reference clone needs its full history');
  const commit = attempt('the tag is not in the reference clone; fetch it first', 'rev-parse', '--verify', '--quiet', `refs/tags/${tag}^{commit}`);
  if (order === 0 && commit !== source.commit) stop(`the tag moved from ${source.commit} to ${commit}`);
  attempt(`the documented commit ${source.commit} is not in the reference clone`, 'cat-file', '-e', `${source.commit}^{commit}`);

  const github = source.repository.replace('https://github.com/', 'https://api.github.com/repos/');
  const packagist = source.distribution?.registry === 'Packagist' ? await packagistRelease(source.name, tag, commit, { fetch, wait }) : null;
  const release = await json(fetch, `${github}/releases/tags/${encodeURIComponent(tag)}`);
  if (release?.draft || release?.prerelease) stop('GitHub marks it as a draft or prerelease');
  if (!packagist && !release) stop('no GitHub release found, and the package is not on Packagist');
  const runs = await json(fetch, `${github}/actions/runs?head_sha=${commit}&per_page=100`);
  const ci = runs === undefined ? undefined : testResult(runs, commit, date);
  const distribution = {
    registry: source.distribution.registry, version: packagist?.entry.version || tag, sourceReference: commit, distReference: commit,
    url: packagist?.url || `${source.repository}/releases/tag/${tag}`, verifiedOn: date,
  };

  const files = treeFiles(clone, commit), read = readFrom(clone, commit);
  const next = nextSource(source, { tag, commit, date, files, read, distribution, ci });
  const changed = git('-c', 'core.quotePath=false', 'diff', '--name-only', '--no-renames', source.commit, commit).split('\n').filter(Boolean);
  const ignored = file => file === source.trust?.changelog;
  const before = releasePages(root, source), writes = new Map();
  const newLine = strategyOf(source) === 'compatibility' && documentationKey(tag, 'compatibility') !== documentationKey(source.selectedTag, 'compatibility');
  const review = (file, text, extra = []) => {
    const hit = touches(changed.filter(item => !ignored(item)), new Set([...linkedFiles(text, source.repository, [source.commit, source.selectedTag]), ...extra]));
    if (hit.length) stop(`the release changes files that ${file} describes, so it needs a review:\n- ${hit.join('\n- ')}\n`);
  };
  const update = (file, text, extra) => {
    if (commit === source.commit) return text;
    review(file, text, extra);
    const result = repin(text, source, next);
    writes.set(file, result);
    return result;
  };
  if (importer) {
    const folder = docsFolder(next) + '/', own = item => item.startsWith(folder);
    changed.splice(0, changed.length, ...changed.filter(item => !own(item)));
    const { docs } = source.documentation, collect = directory => new Map(directory ? readdirSync(path(directory)).filter(file => file.endsWith('.md')).sort().map(file => [file, update(`${directory}/${file}`, readFileSync(path(`${directory}/${file}`), 'utf8'))]) : []);
    const plan = planImport({ root, source: next, files, read, sitePages: collect(docs.sitePages), additions: collect(docs.additions) });
    const lost = newLine ? [] : lostAddresses(before, new Map(plan.outputs.map(item => [item.path, item.text])), next);
    if (lost.length) stop(`existing addresses would disappear:\n- ${lost.join('\n- ')}\nKeep them in the package, or add them to the site sections`);
  } else {
    // The guide is written here: only its version moves, and only if nothing it describes changed.
    const documented = source.sourcePaths.filter(file => !/^(?:tests?|\.github)\//.test(file));
    for (const [file, text] of before) update(file, text, documented);
  }

  const notes = [];
  if (JSON.stringify(next.composerRequirements) !== JSON.stringify(source.composerRequirements) && source.catalog?.requirements && next.catalog.requirements === source.catalog.requirements) notes.push(`Requirements changed; check the home label "${source.catalog.requirements}".`);

  // First write. Every check that can refuse the release is above this line.
  const mentions = [];
  for (const [file, text] of writes) {
    writeFileSync(path(file), text);
    matter(text).content.split('\n').forEach((line, index) => { if (versionPattern(source.selectedTag).test(line)) mentions.push(`${file}: ${line.trim().slice(0, 140)}`); });
  }
  manifest.packages[manifest.packages.indexOf(source)] = next;
  save('maintenance/package-sources.json', manifest);
  if (newLine) {
    const versions = load('maintenance/documentation-versions.json');
    const old = versions.releases.find(item => item.name === source.name && item.version === source.selectedTag && item.documentationKey);
    if (old) old.supportStatus = `Superseded by ${tag}.`;
    save('maintenance/documentation-versions.json', versions);
  }
  const signals = load('maintenance/package-signals.json'), signal = signals.packages[slugOf(source)];
  if (signal && (!parseVersion(signal.latest) || compareVersions(tag, signal.latest) >= 0)) {
    // A date already recorded for this release is kept: the daily check may have set or corrected it.
    const releasedOn = (signal.latest === tag && signal.releasedOn) || (release?.published_at || packagist?.entry['published-time'] || packagist?.entry.time)?.slice(0, 10) || null;
    Object.assign(signal, { latest: tag, releasedOn });
    save('maintenance/package-signals.json', signals);
  }
  const run = (script, ...parameters) => execFileSync(process.execPath, [path(script), ...parameters], { cwd: root, stdio: ['ignore', 'ignore', 'inherit'] });
  const workspace = mkdtempSync(join(tmpdir(), 'docs-publish-'));
  try {
    run('scripts/update-docs.mjs', '--package', source.name, '--reference', clone, '--apply');
    // Replaced tags without a snapshot of their own get the usual archive page.
    mkdirSync(join(workspace, 'references'));
    symlinkSync(clone, join(workspace, 'references', source.repository.split('/').at(-1)), 'dir');
    if (packagist) writeFileSync(join(workspace, `${slugOf(source)}.json`), JSON.stringify(packagist.data));
    run('scripts/archive-tags.mjs', '--references', join(workspace, 'references'), ...(packagist ? ['--packagist', workspace] : []), '--package', source.name);
    updateHistory(root, date);
  } catch (error) {
    throw new Error(`${source.name} ${tag}: stopped while writing; discard the changes in the working tree. ${error.message}`);
  } finally { rmSync(workspace, { recursive: true, force: true }); }
  const tests = next.trust?.ciResult ? next.trust.ciResult.summary : 'no passed test run on the release commit, so none is shown';
  log(`${source.name}: ${source.selectedTag === tag ? `${tag} confirmed` : `${source.selectedTag} -> ${tag}`} at ${commit} (${importer ? `imported from ${docsFolder(next)}` : 'version only'}). Tests: ${tests}.`);
  notes.forEach(note => log(note));
  if (mentions.length) log(`Lines that still name ${source.selectedTag}; check that they are historical:\n- ${mentions.join('\n- ')}`);
  return { source: next, mentions };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const args = process.argv.slice(2), options = {};
  try {
    for (let index = 0; index < args.length; index += 2) {
      if (!['--package', '--tag', '--reference'].includes(args[index]) || !args[index + 1] || args[index + 1].startsWith('--')) throw new Error('Usage: node scripts/publish-release.mjs --package NAME --tag TAG --reference CLONE');
      options[args[index].slice(2)] = args[index + 1];
    }
    if (!options.package || !options.tag || !options.reference) throw new Error('Usage: node scripts/publish-release.mjs --package NAME --tag TAG --reference CLONE');
    await publish({ root: resolve(import.meta.dirname, '..'), name: options.package, tag: options.tag, reference: options.reference });
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
