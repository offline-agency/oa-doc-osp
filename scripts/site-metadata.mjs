// Shared page metadata: titles, breadcrumbs, social tags, JSON-LD and project facts.
// Every value is derived from page frontmatter or the pinned registries; nothing is fetched.
export const origin = 'https://docs.offlineagency.com';
export const brand = 'OFFLINE Agency';
export const organization = {
  '@type': 'Organization', '@id': `${origin}/#organization`, name: brand, url: 'https://offlineagency.it/',
  logo: `${origin}/oa-eb.png`, sameAs: ['https://github.com/offline-agency'],
};
export const website = {
  '@type': 'WebSite', '@id': `${origin}/#website`, name: `${brand} open-source documentation`, url: `${origin}/`,
  inLanguage: 'en', publisher: { '@id': organization['@id'] },
};
export const socialImage = { url: `${origin}/og-default.png`, width: 1200, height: 630, alt: 'OFFLINE Agency open-source documentation' };

const versionSuffix = / — (?:stable )?(?:v[\d.]+ · )?v?\d[\w.-]*$/;
export const baseTitle = title => String(title || '').replace(/^Archived [^ ]+ — /, '').replace(versionSuffix, '').trim();
// "Laravel Cart v4" names the current line: a page about another major drops it. "API v2" is part of a product name.
export function releaseName(release) {
  const name = baseTitle(release.pages[0].title), line = name.match(/(?<!\bAPI) v(\d+)(?:\.\d+)*$/);
  return line && line[1] !== release.version.match(/\d+/)?.[0] ? name.slice(0, line.index) : name;
}
export const releaseFor = (route, releases) => releases.find(release => release.pages.some(page => page.route === route));
// Unversioned overviews (/laravel-webex/) show the selected release; versioned lines redirect instead.
export const currentOverviews = (releases, sources) => releases.filter(release => !release.documentationKey && sources.some(source => source.name === release.name && source.selectedTag === release.version))
  .map(release => ({ release, ...release.pages.find(page => page.route === release.route) }));
const lineLabel = (release, context) => context?.archive ? `${release.version} archive` : context?.key && context.key !== release.version ? context.key : release.version;
function packageName(release, context) {
  const name = releaseName(release), line = lineLabel(release, context);
  return name.endsWith(` ${line}`) ? name : `${name} ${line}`;
}

export function headTitle({ route, title, frontmatter = {} }, context, releases, sources = []) {
  if (frontmatter.seoTitle) return `${frontmatter.seoTitle} | ${brand}`;
  const release = context?.snapshot && releaseFor(route, releases);
  if (!release) return `${baseTitle(title) || (route === '/404.html' ? 'Page not found' : 'Documentation')} | ${brand}`;
  const overview = release.route === route;
  const seoTitle = !context.archive && sources.find(source => source.name === release.name)?.catalog?.seoTitle;
  if (overview) return `${seoTitle || `${packageName(release, context)} documentation`} | ${brand}`;
  return `${baseTitle(title)} — ${packageName(release, context)} | ${brand}`;
}

// The version is its own step on older releases; the package step then points to the current guide.
export function breadcrumbs({ route, title, label }, context, releases, sources = []) {
  if (route === '/' || route === '/404.html') return [];
  const items = [{ name: 'Docs', url: `${origin}/` }];
  const release = context?.snapshot && releaseFor(route, releases);
  const source = sources.find(item => item.name === (release?.name || `offline-agency/${context?.package}`));
  // "Fatture in Cloud API v1 — historical integration": the status tag already says the second part.
  const short = name => source?.catalog ? name.split(' — ')[0] : name;
  if (release) {
    const name = short(releaseName(release));
    const current = context.channel === 'next' || source && source.selectedTag === release.version && source.commit === release.commit;
    if (current) items.push({ name, url: origin + release.route });
    else items.push({ name, url: origin + (source?.route || release.route), otherVersion: true }, { name: /^\d/.test(release.version) ? `v${release.version}` : release.version, url: origin + release.route });
    if (release.route !== route) items.push({ name: label || baseTitle(title), url: origin + route });
  } else items.push({ name: short(baseTitle(title)), url: origin + route });
  return items;
}

export function projectFacts(route, context, releases, sources, history = {}) {
  const release = context?.snapshot
    ? releases.find(item => item.route === route)
    : currentOverviews(releases, sources).find(item => item.currentRoute === route)?.release;
  if (!release) return null;
  const source = sources.find(item => item.name === release.name);
  if (!source?.trust) return null;
  // Older lines can lack files the current release has; per-version overrides keep links truthful.
  const trust = { ...source.trust, ...source.trust.releases?.[release.version] };
  const pinned = release.commit;
  const file = (path, commit = pinned) => path ? `${source.repository}/blob/${commit}/${path}` : null;
  // license.commit: a license file added after the documented commit.
  return {
    purpose: trust.purpose || source.catalog?.details || null,
    publisher: { name: trust.publisher, url: 'https://github.com/offline-agency' },
    repository: source.repository,
    sourceTree: `${source.repository}/tree/${pinned}`,
    commit: pinned,
    release: context.channel === 'next' ? null : release.version,
    releaseUrl: context.channel === 'next' ? null : `${source.repository}/releases/tag/${release.version}`,
    license: trust.license ? { spdx: trust.license.spdx, url: file(trust.license.path, trust.license.commit) } : null,
    changelog: file(trust.changelog),
    contributing: file(trust.contributing),
    security: file(trust.security),
    privateVulnerabilityReporting: trust.privateVulnerabilityReporting,
    issues: trust.issues,
    workflows: trust.workflows ? `${source.repository}/tree/${pinned}/${trust.workflows}` : null,
    ciResult: trust.ciResult && pinned === source.commit ? trust.ciResult : null,
    verifiedOn: trust.verifiedOn,
    revisedOn: history[route]?.changedOn || null,
    heading: releaseName(release),
    status: release.commit === source.commit ? statusLabels[source.catalog?.maintenanceStatus] || null : 'Older release',
    technology: technologyLabels[source.catalog?.ecosystem] || null,
    php: phpVersions(release.composerRequirements?.php),
    laravel: laravelLines(release.composerRequirements),
    packagist: source.distribution?.registry === 'Packagist' ? source.name : null,
    github: source.repository.replace('https://github.com/', ''),
  };
}

const statusLabels = { maintained: 'Maintained', next: 'Unreleased', legacy: 'Legacy' };
const technologyLabels = { php: 'PHP', javascript: 'JavaScript', postgresql: 'PostgreSQL' };
// "^11.0|^12.0" -> ['11', '12']; reads laravel/framework, else any illuminate/* constraint.
export function laravelLines(requirements = {}) {
  const constraint = requirements['laravel/framework'] || Object.entries(requirements).find(([name]) => name.startsWith('illuminate/'))?.[1];
  if (!constraint) return null;
  const lines = constraint.split(/\|\|?/).map(part => part.trim().replace(/^[\^~>=<\s]+/, '').split('.')).filter(([major]) => /^\d+$/.test(major))
    .map(([major, minor]) => Number(major) < 6 && minor && minor !== '0' && minor !== '*' ? `${major}.${minor}` : major);
  return lines.length ? [...new Set(lines)] : null;
}

// "~8.4.0 || ~8.5.0" lists whole minor lines: "8.4 / 8.5". Other constraints stay as declared.
export function phpVersions(constraint) {
  if (!constraint) return null;
  const lines = constraint.split(/\|\|?/).map(part => part.trim().match(/^~(\d+\.\d+)\.0$/)?.[1]);
  return lines.every(Boolean) ? lines.join(' / ') : constraint;
}

const programmingLanguage = { php: 'PHP', javascript: 'JavaScript' };
export function structuredData(page, { canonical, title, description, crumbs, facts, context, release, source, revisedOn }) {
  const graph = [organization, website];
  const pageId = `${canonical}#webpage`;
  const webPage = {
    '@type': page.frontmatter?.pageType === 'AboutPage' ? 'AboutPage' : page.route === '/' ? 'CollectionPage' : 'WebPage',
    '@id': pageId, url: canonical, name: title, description, inLanguage: 'en',
    isPartOf: { '@id': website['@id'] }, publisher: { '@id': organization['@id'] },
    ...(revisedOn ? { dateModified: revisedOn } : {}),
  };
  if (crumbs.length) {
    webPage.breadcrumb = { '@id': `${canonical}#breadcrumb` };
    graph.push({ '@type': 'BreadcrumbList', '@id': `${canonical}#breadcrumb`, itemListElement: crumbs.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, item: item.url })) });
  }
  if (facts && source) {
    const id = `${origin}${release.route}#software`;
    webPage.about = { '@id': id };
    graph.push({
      '@type': 'SoftwareSourceCode', '@id': id, name: source.catalog?.title || releaseName(release),
      codeRepository: source.repository, ...(facts.release ? { version: facts.release } : {}),
      ...(facts.license ? { license: facts.license.url } : {}),
      ...(programmingLanguage[source.catalog?.ecosystem] ? { programmingLanguage: programmingLanguage[source.catalog.ecosystem] } : {}),
      maintainer: { '@id': organization['@id'] },
    });
  }
  graph.push(webPage);
  return { '@context': 'https://schema.org', '@graph': graph };
}

// JSON-LD is serialized into a <script>; escape characters that could close it.
export const jsonLd = value => JSON.stringify(value).replaceAll('<', '\\u003c').replaceAll('>', '\\u003e').replaceAll('&', '\\u0026');

export function socialHead({ canonical, title, description, home }) {
  return [
    ['meta', { property: 'og:type', content: home ? 'website' : 'article' }],
    ['meta', { property: 'og:site_name', content: `${brand} Docs` }],
    ['meta', { property: 'og:title', content: title }],
    ['meta', { property: 'og:description', content: description }],
    ['meta', { property: 'og:url', content: canonical }],
    ['meta', { property: 'og:image', content: socialImage.url }],
    ['meta', { property: 'og:image:width', content: String(socialImage.width) }],
    ['meta', { property: 'og:image:height', content: String(socialImage.height) }],
    ['meta', { property: 'og:image:alt', content: socialImage.alt }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:title', content: title }],
    ['meta', { name: 'twitter:description', content: description }],
    ['meta', { name: 'twitter:image', content: socialImage.url }],
    ['meta', { name: 'twitter:image:alt', content: socialImage.alt }],
  ];
}
