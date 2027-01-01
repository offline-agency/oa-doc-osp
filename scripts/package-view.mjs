// Presentation data for the documentation layout, derived from the pinned registries only.
import { createRequire } from 'node:module';
const { compareVersions, parseVersion } = createRequire(import.meta.url)('./documentation-versions.cjs');
import { laravelLines } from './site-metadata.mjs';
const slugOf = name => name.split('/').at(-1);
export const versionLabel = version => /^\d/.test(version || '') ? `v${version}` : version;

// One entry per release, grouped; the "Current" alias and its pinned copy collapse into a single option.
export function versionGroups(context, releases) {
  if (!context) return [];
  const groups = new Map();
  const add = (group, option) => groups.set(group, [...(groups.get(group) || []), option]);
  for (const option of context.options) {
    const release = releases.find(item => item.route === option.route || item.pages.some(page => page.route === option.route));
    const isAlias = !release;
    const version = release?.version || context.options[0].label.match(/\(([^)]+)\)/)?.[1];
    const duplicate = !isAlias && context.options.some(other => other !== option && other.label === `Current (${version})`);
    if (duplicate && option.route !== context.selected) continue;
    if (isAlias && context.selected !== option.route && context.options.some(other => other.route === context.selected && other.label === version)) continue;
    const group = version === 'next' ? 'Unreleased' : release?.archive ? 'Archive' : isAlias || duplicate || option.route === context.currentRoute ? 'Current' : 'Previous';
    add(group, { label: version === 'next' ? `next, ${context.commit.slice(0, 7)}` : versionLabel(version), route: option.route, href: option.href || option.route });
  }
  return ['Current', 'Unreleased', 'Previous', 'Archive'].filter(name => groups.has(name)).map(name => ({ name, options: groups.get(name) }));
}

export function isBehind(documented, latest) {
  if (!parseVersion(documented) || !parseVersion(latest) || parseVersion(latest).prerelease.length) return false;
  return compareVersions(latest, documented) > 0;
}

// The first install command of the guide itself, so the header never disagrees with the page.
export const installCommand = (markdown, name) => markdown.match(new RegExp(`^\\s*(composer require (?:--\\S+ )?${name}(?:[:\\s"'][^\\n]*)?)$`, 'm'))?.[1].trim() || null;

// Short texts for the guide columns. Presentation only: facts stay in the registries.
const NOTES = {
  'laravel-mongo-auto-sync': { upgrade: 'The driver, the PHP version and several behaviors change.' },
  'laravel-fatture-in-cloud-v2': { lead: 'Company configuration, typed results and implemented endpoint coverage.' },
  'laravel-fatture-in-cloud': { replaced: 'For Fatture in Cloud API v1, retired in 2023. Its page explains how to migrate.', migrate: '#use-cases-and-migration' },
  'braintree-vue3': { lead: 'Vue 3 composables and renderless components for the Braintree Web SDK.', platform: 'Vue 3' },
  'vue3-burger-menu': { platform: 'Vue 3' },
};

// "3.1.1" belongs to the 3.x line, "0.1.8" to 0.1.x.
export function lineOf(version) {
  const parsed = parseVersion(version);
  if (!parsed) return null;
  const { major, minor } = parsed;
  return major ? `${major}.x` : `0.${minor}.x`;
}
export function isLastOfLine(name, version, releases) {
  const line = lineOf(version);
  return !!line && releases.filter(release => release.name === name && lineOf(release.version) === line && !parseVersion(release.version).prerelease.length)
    .every(release => compareVersions(release.version, version) <= 0);
}

// Three or more consecutive Laravel versions read better as a range: "5 to 8".
export function laravelRange(lines) {
  if (!lines) return null;
  const majors = lines.map(line => Math.floor(Number(line)));
  const consecutive = majors.length > 2 && majors.every((major, index) => !index || major === majors[index - 1] + 1);
  return consecutive ? `${lines[0]} to ${lines.at(-1)}` : lines.join(' / ');
}

const DAY = 86400000;
export const isRecent = (date, now = Date.now(), days = 183) => !!date && now - Date.parse(date) <= days * DAY && Date.parse(date) <= now;

export function packageView(context, sources, signals, now = Date.now()) {
  if (!context) return null;
  const source = sources.find(item => slugOf(item.name) === context.package);
  if (!source?.catalog) return null;
  const { catalog } = source;
  const live = signals.packages[context.package] || {};
  const current = context.channel !== 'next' && context.version === source.selectedTag;
  const legacy = catalog.maintenanceStatus === 'legacy';
  const state = context.channel === 'next' ? 'next' : context.archive ? 'archive' : !current ? 'previous' : legacy ? 'legacy' : 'current';
  const related = name => { const target = sources.find(item => item.name === name); return target && { name: slugOf(target.name), route: target.route, details: target.catalog.details }; };
  const replacement = sources.find(item => item.catalog?.replaces === source.name);
  const guide = source.route, notes = NOTES[context.package] || {};
  const behind = state === 'current' && isBehind(source.selectedTag, live.latest);
  // "Fatture in Cloud API v2 wrapper, v3.0.1.": first sentence of the catalog entry plus the release.
  const summary = item => `${item.catalog.details.split('. ')[0].replace(/\.$/, '')}, ${versionLabel(item.selectedTag)}.`;
  return {
    name: context.package, state, topic: catalog.topic, lead: ['current', 'next'].includes(state) ? notes.lead || null : null,
    version: context.channel === 'next' ? null : versionLabel(context.version), line: context.channel === 'next' ? null : lineOf(context.version), commit: context.commit,
    repository: source.repository, packagist: source.distribution?.registry === 'Packagist' ? source.name : null,
    changelog: source.trust?.changelog && state === 'current' ? `${source.repository}/blob/${source.selectedTag}/${source.trust.changelog}` : null,
    latest: state === 'current' ? versionLabel(live.latest || source.selectedTag) : null,
    behind,
    changes: `${source.repository}/compare/${source.selectedTag}...${live.latest}`,
    downloads: live.downloads ?? null, stars: live.stars ?? null, releasedOn: state === 'current' && isRecent(live.releasedOn, now) ? live.releasedOn : null,
    news: state === 'current' && !behind && catalog.news?.version === source.selectedTag && isRecent(live.releasedOn, now) ? { title: `New in ${versionLabel(source.selectedTag)}`, text: catalog.news.text, url: `${source.repository}/releases/tag/${source.selectedTag}` } : null,
    upgrade: catalog.upgrade && ['current', 'previous'].includes(state) ? { from: catalog.upgrade.from, current: versionLabel(source.selectedTag).split('.')[0], text: notes.upgrade || null, href: catalog.upgrade.target.startsWith('/') ? catalog.upgrade.target : guide + catalog.upgrade.target, local: state === 'current' && catalog.upgrade.target.startsWith('#') ? catalog.upgrade.target : null } : null,
    replaces: catalog.replaces && state === 'current' ? { ...related(catalog.replaces), text: NOTES[slugOf(catalog.replaces)]?.replaced || null } : null,
    replacedBy: replacement ? { ...related(replacement.name), text: summary(replacement), migrate: notes.migrate ? guide + notes.migrate : null } : null,
    usedIn: state === 'current' && catalog.usedIn?.length ? catalog.usedIn : null,
    contact: ['current', 'next'].includes(state) && catalog.contact ? { question: catalog.contact, url: `https://offlineagency.it/en/contact/?utm_source=docs&utm_medium=referral&utm_campaign=${context.package}#write-message` } : null,
  };
}

const phpFloor = constraint => { const version = constraint?.match(/^(?:\^|>=)\s*(\d+\.\d+)$/)?.[1]; return version ? `PHP ${version}+` : null; };

// Home cards: the catalog entry plus what helps compare projects. Awards are computed in the browser too, from the same rule.
export function homeProjects(projects, sources, releases, signals, now = Date.now()) {
  return projects.map(project => {
    const source = sources.find(item => item.route === project.link), name = slugOf(source.name), signal = signals.packages[name] || {};
    const replacement = sources.find(item => item.catalog?.replaces === source.name);
    const laravel = laravelLines(source.composerRequirements);
    return {
      ...project, name, topic: source.catalog.topic, release: source.selectedTag ? versionLabel(source.selectedTag) : source.commit.slice(0, 7),
      platform: laravel ? `Laravel ${laravel.join(' / ')}` : NOTES[name]?.platform || phpFloor(source.composerRequirements?.php), downloads: signal.downloads ?? null, stars: signal.stars ?? null,
      releasedOn: signal.releasedOn || null, recent: isRecent(signal.releasedOn, now),
      replacedBy: replacement ? { name: slugOf(replacement.name), route: replacement.route } : null,
    };
  });
}

// Copied Markdown works outside the site: root-relative links become absolute, code blocks stay untouched.
export const markdownCopy = content => content.replace(/^---\n[\s\S]*?\n---\n/, '').trimStart().split(/(^```[\s\S]*?^```)/m)
  .map((part, index) => index % 2 ? part : part.replaceAll('](/', '](https://docs.offlineagency.com/')).join('');

// Menu groups for guides long enough to need them. Unlisted pages stay visible under "More".
const GROUPS = {
  '/braintree-vue3/next/': [
    [null, { '': 'Overview', 'data-collector': 'Data Collector', 'getting-started': 'Getting Started', 'hosted-fields': 'Hosted Fields', installation: 'Installation', paypal: 'PayPal Checkout', 'three-d-secure': '3D Secure', venmo: 'Venmo', api: 'Public API source index', integration: 'Integration notes' }],
  ],
  '/laravel-cart/': [
    ['Start', { '': 'Overview', choosing: 'Choosing Laravel Cart', installation: 'Installation', configuration: 'Configuration', usage: 'Usage' }],
    ['Guides', { coupons: 'Coupons', 'money-and-tax': 'Money and tax', 'post-discount-tax': 'Post-discount tax', 'variants-and-wishlist': 'Variants and wishlist', authentication: 'Authentication and guests', 'api-and-mobile': 'API and mobile', integrations: 'Livewire and Inertia', 'redis-sessions': 'Redis sessions', testing: 'Testing' }],
    ['Reference', { reference: 'API reference', capabilities: 'Capability map', storage: 'Storage guarantees', 'product-identity': 'Product identity', performance: 'Measurements', alternatives: 'Alternatives', agents: 'Laravel Boost and agents' }],
    ['Upgrade', { upgrading: 'Upgrading', troubleshooting: 'Troubleshooting' }],
  ],
};
export function groupedNav(root, pages) {
  if (!pages) return null;
  // Groups belong to the package, so a new major keeps them: "/laravel-cart/v5/" uses "/laravel-cart/".
  const groups = GROUPS[root] || GROUPS[root.replace(/v\d+\/$/, '')];
  if (!groups) return [{ title: null, pages: pages.length > 3 ? pages.map(page => page.link === root ? { ...page, text: 'Overview' } : page) : pages }];
  const topic = page => page.link.slice(root.length).replace(/\/$/, '');
  const listed = new Set(groups.flatMap(([, topics]) => Object.keys(topics)));
  const result = groups.map(([title, topics]) => ({ title, pages: Object.entries(topics).flatMap(([key, text]) => pages.filter(page => topic(page) === key).map(page => ({ ...page, text }))) }));
  const rest = pages.filter(page => !listed.has(topic(page)));
  return [...result, ...(rest.length ? [{ title: 'More', pages: rest }] : [])].filter(group => group.pages.length);
}

// Relations and upgrade targets must exist, so a guide never sends readers nowhere.
export function validateRelations(sources, headingIds) {
  const errors = [];
  for (const source of sources.filter(item => item.catalog)) {
    const { replaces, upgrade, news, topic, usedIn = [] } = source.catalog;
    if (!topic) errors.push(`${source.name}: missing catalog topic`);
    if (replaces && !sources.some(item => item.name === replaces && item.catalog)) errors.push(`${source.name}: replaces an unknown package ${replaces}`);
    if (!Array.isArray(usedIn) || usedIn.some(item => !item?.name?.trim?.() || (item.url !== undefined && !/^https:\/\/\S+$/.test(item.url)) || (item.note !== undefined && !item.note?.trim?.()) || Object.keys(item).some(key => !['name', 'url', 'note'].includes(key)))) errors.push(`${source.name}: invalid usedIn`);
    if (news && news.version !== source.selectedTag) errors.push(`${source.name}: news describes ${news.version}, not ${source.selectedTag}`);
    if (upgrade?.target.startsWith('#') && !headingIds(source).has(upgrade.target.slice(1))) errors.push(`${source.name}: missing upgrade section ${upgrade.target}`);
  }
  return errors;
}
