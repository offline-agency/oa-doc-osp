// Public release figures for maintenance/package-signals.json.
//   --check                 validates the file without network
//   --update                refreshes it from GitHub and Packagist
//   --issues FILE           prints which delay issues to open or close, given the existing ones
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { isBehind, versionLabel } from './package-view.mjs';
const { compareVersions, parseVersion } = createRequire(import.meta.url)('./documentation-versions.cjs');
const slugOf = name => name.split('/').at(-1);
const isStable = version => { const parsed = parseVersion(version); return !!parsed && !parsed.prerelease.length; };
const isCount = value => Number.isSafeInteger(value) && value >= 0;
const isDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().startsWith(value);
const onPackagist = source => source.distribution?.registry === 'Packagist';

// Legacy guides and unreleased packages have no delay to report.
export const trackedPackages = sources => sources.filter(source => source.selectedTag && source.catalog && source.catalog.maintenanceStatus !== 'legacy');

export function validateSignals(signals, sources) {
  const errors = [], fields = ['latest', 'releasedOn', 'downloads', 'stars'];
  if (signals?.schemaVersion !== 1) errors.push('Signals: unsupported schemaVersion');
  if (!isDate(signals?.collectedOn)) errors.push('Signals: invalid collectedOn');
  const packages = signals?.packages || {}, tracked = new Map(trackedPackages(sources).map(source => [slugOf(source.name), source]));
  for (const name of tracked.keys()) if (!packages[name]) errors.push(`${name}: missing signals`);
  for (const [name, entry] of Object.entries(packages)) {
    const source = tracked.get(name);
    if (!source) { errors.push(`${name}: signals for a package that is not tracked`); continue; }
    if (!entry) continue;
    if (Object.keys(entry).sort().join() !== [...fields].sort().join()) errors.push(`${name}: expected exactly ${fields.join(', ')}`);
    if (!isStable(entry.latest)) errors.push(`${name}: latest is not a stable version`);
    else if (compareVersions(entry.latest, source.selectedTag) < 0) errors.push(`${name}: latest ${entry.latest} is older than the documented ${source.selectedTag}`);
    if (entry.releasedOn !== null && !isDate(entry.releasedOn)) errors.push(`${name}: invalid releasedOn`);
    for (const field of ['downloads', 'stars']) if (entry[field] !== null && !isCount(entry[field])) errors.push(`${name}: ${field} must be a whole number or null`);
  }
  return errors;
}

const newest = releases => releases.filter(item => isStable(item.version)).reduce((best, item) => !best || compareVersions(item.version, best.version) > 0 ? item : best, null);

// `request(url)` resolves to parsed JSON and throws when the source does not answer.
export async function collect(source, request) {
  const slug = slugOf(source.name), repository = source.repository.replace('https://github.com/', ''), problems = [];
  const ask = async (label, url, pick) => {
    try { return pick(await request(url)); } catch (error) { problems.push(`${slug}: ${label} unavailable (${error.message})`); return undefined; }
  };
  const count = value => { if (!isCount(value)) throw new Error('unexpected response'); return value; };
  const [github, stars, packagist, downloads] = await Promise.all([
    ask('GitHub releases', `https://api.github.com/repos/${repository}/releases?per_page=100`, data => data.filter(item => !item.draft && !item.prerelease).map(item => ({ version: item.tag_name, date: item.published_at?.slice(0, 10) }))),
    ask('GitHub stars', `https://api.github.com/repos/${repository}`, data => count(data.stargazers_count)),
    // Packagist omits a field that repeats the previous entry.
    onPackagist(source) ? ask('Packagist versions', `https://repo.packagist.org/p2/${source.name}.json`, data => { let time; return data.packages[source.name].map(item => ({ version: item.version, date: (time = item.time ?? time)?.slice(0, 10) })); }) : null,
    onPackagist(source) ? ask('Packagist downloads', `https://packagist.org/packages/${source.name}/stats.json`, data => count(data.downloads.total)) : null,
  ]);
  // Readers can only install what the registry offers, so a GitHub-only tag is not a release of a Packagist package.
  const available = onPackagist(source) ? packagist : github, release = available && newest(available);
  if (available && !release) problems.push(`${slug}: no stable release found`);
  const published = release && github?.find(item => isStable(item.version) && !compareVersions(item.version, release.version))?.date, date = published || release?.date;
  return { release: release && { version: release.version, date: isDate(date) ? date : null, published: isDate(published) }, stars, downloads, problems };
}

export async function updateSignals(signals, sources, request, today) {
  const packages = { ...signals.packages }, problems = [];
  for (const source of trackedPackages(sources)) {
    const slug = slugOf(source.name), previous = packages[slug] || { latest: source.selectedTag, releasedOn: null, downloads: null, stars: null };
    const found = await collect(source, request), next = { ...previous };
    problems.push(...found.problems);
    const order = found.release ? compareVersions(found.release.version, previous.latest) : 0;
    if (order > 0) Object.assign(next, { latest: found.release.version, releasedOn: found.release.date });
    else if (order < 0) problems.push(`${slug}: found ${found.release.version}, older than the recorded ${previous.latest}; kept`);
    // Packagist only knows the commit date, so a recorded date is corrected from the GitHub release alone.
    else if (found.release) next.releasedOn = found.release.published ? found.release.date : previous.releasedOn ?? found.release.date;
    next.downloads = found.downloads ?? previous.downloads;
    next.stars = found.stars ?? previous.stars;
    packages[slug] = next;
  }
  const changed = JSON.stringify(packages) !== JSON.stringify(signals.packages);
  return { signals: changed ? { ...signals, collectedOn: today, packages } : signals, changed, problems };
}

const issueTitle = (slug, version) => `Guide behind: ${slug} ${versionLabel(version)}`;

// One issue per late version. A version closed by hand is not opened again.
export function delayIssues(signals, sources, existing) {
  const open = [], close = [], titles = new Set(existing.map(issue => issue.title));
  for (const source of trackedPackages(sources)) {
    const slug = slugOf(source.name), latest = signals.packages[slug]?.latest, title = issueTitle(slug, latest);
    if (isBehind(source.selectedTag, latest) && !titles.has(title)) open.push({
      title, body: `${versionLabel(latest)} is out. The guide still describes ${versionLabel(source.selectedTag)}.\n\nChanges: ${source.repository}/compare/${source.selectedTag}...${latest}\n\nThis issue closes when the guide covers the release.`,
    });
    const prefix = issueTitle(slug, '');
    for (const issue of existing) {
      const version = issue.state === 'OPEN' && issue.title.startsWith(prefix) && issue.title.slice(prefix.length);
      if (version && isStable(version) && compareVersions(source.selectedTag, version) >= 0) close.push(issue.number);
    }
  }
  return { open, close };
}

async function requestJson(url) {
  const headers = { Accept: 'application/json', 'User-Agent': 'docs-signals' };
  if (process.env.GITHUB_TOKEN && url.startsWith('https://api.github.com/')) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const file = name => resolve(import.meta.dirname, '../maintenance', name), read = path => JSON.parse(readFileSync(path, 'utf8'));
  const [mode, argument, ...rest] = process.argv.slice(2);
  if (!['--check', '--update', '--issues'].includes(mode) || (mode === '--issues') !== !!argument || rest.length) throw new Error('Use --check, --update or --issues FILE');
  const signals = read(file('package-signals.json')), sources = read(file('package-sources.json')).packages;
  const verify = data => { const errors = validateSignals(data, sources); if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; } return !errors.length; };
  if (mode === '--check') {
    if (verify(signals)) console.log(`Package signals: ${Object.keys(signals.packages).length} packages checked without network.`);
  } else if (mode === '--issues') {
    console.log(JSON.stringify(delayIssues(signals, sources, read(argument)), null, 2));
  } else {
    let answers = 0;
    const result = await updateSignals(signals, sources, async url => { const data = await requestJson(url); answers++; return data; }, new Date().toISOString().slice(0, 10));
    for (const problem of result.problems) console.warn(`Warning: ${problem}`);
    if (!answers) { console.error('No source answered; signals unchanged.'); process.exitCode = 1; }
    else if (verify(result.signals)) {
      if (result.changed) writeFileSync(file('package-signals.json'), JSON.stringify(result.signals, null, 2) + '\n');
      console.log(result.changed ? 'Package signals updated.' : 'Package signals already current.');
    }
  }
}
