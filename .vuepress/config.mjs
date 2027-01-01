import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { defineUserConfig } from 'vuepress'
import { viteBundler } from '@vuepress/bundler-vite'
import { defaultTheme } from '@vuepress/theme-default'
import { searchPlugin } from '@vuepress/plugin-search'
import { markdownContainerPlugin } from '@vuepress/plugin-markdown-container'
import footnote from 'markdown-it-footnote'
import { pagePolicy } from '../scripts/site-publication.mjs'
import { catalog } from '../scripts/catalog.mjs'
import { groupedNav, homeProjects, installCommand, isLastOfLine, laravelRange, markdownCopy, packageView, versionGroups } from '../scripts/package-view.mjs'
import { baseTitle, releaseName, headTitle, breadcrumbs, projectFacts, structuredData, jsonLd, socialHead, releaseFor } from '../scripts/site-metadata.mjs'

const require = createRequire(import.meta.url)
const { versionContext } = require('../scripts/documentation-versions.cjs')
const directory = fileURLToPath(new URL('.', import.meta.url))
const root = resolve(directory, '..')
const sources = JSON.parse(readFileSync(resolve(root, 'maintenance/package-sources.json'), 'utf8'))
const versions = JSON.parse(readFileSync(resolve(root, 'maintenance/documentation-versions.json'), 'utf8'))
const history = JSON.parse(readFileSync(resolve(root, 'maintenance/content-history.json'), 'utf8')).pages
// Marks pages where scripts run, so controls that need JavaScript stay hidden without it.
const scriptFlag = [['script', {}, 'document.documentElement.classList.add("oa-js")']]
const signals = JSON.parse(readFileSync(resolve(root, 'maintenance/package-signals.json'), 'utf8'))
const builtAt = Date.now()
const versionSidebars = Object.fromEntries(versions.releases.map(release => [release.route, release.pages.map(page => ({ text: page.title, link: page.route }))]))
// Sidebar pages for the documentation layout; the longest matching prefix wins.
const sidebars = {
  ...versionSidebars,
  '/laravel-cart/': [{ text: 'Historical site archive', link: '/laravel-cart/legacy/' }, { text: 'Site URL migration', link: '/laravel-cart/url-migration/' }],
  '/laravel-webex/': [{ text: 'Guide — 2.0.0', link: '/laravel-webex/' }, { text: 'Implemented API coverage', link: '/laravel-webex/coverage/' }],
}
const siteDescription = 'Release-pinned guides to OFFLINE Agency open-source packages, with explicit historical and unavailable references.'
const escape = info => info.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const publication = {
  name: 'documentation-publication',
  extendsPageOptions(options) {
    if (!options.filePath || options.frontmatter?.permalink) return
    const relative = options.filePath.replaceAll('\\', '/').slice(root.length + 1)
    if (relative === 'README.md' || relative === 'index.md') return
    options.frontmatter = { ...options.frontmatter, permalink: `/${relative.replace(/(?:README|index)\.md$/, '').replace(/\.md$/, '').replace(/\/$/, '')}/` }
  },
  extendsPage(page) {
    const route = page.frontmatter.permalink || page.path
    const context = versionContext(route, versions.releases, sources.packages)
    const policy = pagePolicy(route, context, versions.redirects || [])
    const described = context?.snapshot && releaseFor(route, versions.releases)
    if (described) {
      const name = baseTitle(described.pages[0].title), own = releaseName(described)
      page.title = page.title.replace(name, own)
      if (page.frontmatter.description) page.frontmatter.description = page.frontmatter.description.replace(name, own)
    }
    if (context?.archive) page.title = `Archived ${context.version} — ${page.title}`
    page.data.documentationVersion = context
    page.data.documentationSeo = policy
    const active = context && sources.packages.find(source => source.name === `offline-agency/${context.package}`)
    page.data.documentationSearchRank = context?.channel === 'next' ? 3 : context?.snapshot ? active?.selectedTag === context.version && active?.commit === context.commit ? 0 : 1 : 2
    const managed = ([tag, attrs]) => (tag === 'link' && attrs?.rel === 'canonical') || (tag === 'meta' && (attrs?.name === 'robots' || /^(og|twitter):/.test(attrs?.property || attrs?.name || ''))) || (tag === 'script' && attrs?.type === 'application/ld+json')
    page.frontmatter.head = (page.frontmatter.head || []).filter(entry => !managed(entry))
    page.frontmatter.head.push(['link', { rel: 'canonical', href: policy.canonical }], ['meta', { name: 'robots', content: policy.robots }])
    // One title/description/social/JSON-LD set per page, derived from the registries.
    const meta = { route, title: page.title, frontmatter: page.frontmatter }
    const title = headTitle(meta, context, versions.releases, sources.packages)
    const description = page.frontmatter.description || siteDescription
    // Sidebar pages for the documentation layout; breadcrumbs reuse their short names.
    const key = Object.keys(sidebars).filter(prefix => route.startsWith(prefix)).sort((a, b) => b.length - a.length)[0]
    page.data.docNav = key && sidebars[key].length > 1 ? sidebars[key] : null
    page.data.navGroups = groupedNav(key, page.data.docNav)
    const label = page.data.navGroups?.flatMap(group => group.pages).find(item => item.link === route)?.text
    const crumbs = breadcrumbs({ ...meta, label: label && baseTitle(label) }, context, versions.releases, sources.packages)
    const facts = projectFacts(route, context, versions.releases, sources.packages, history)
    const release = context?.snapshot ? releaseFor(route, versions.releases) : null
    const source = release && sources.packages.find(item => item.name === release.name)
    page.data.headTitle = title
    page.data.breadcrumbs = crumbs
    page.data.projectFacts = facts
    page.data.heading = page.markdownEnv.pageHeading || null
    // Versions, package column, edit target and revision date for the documentation layout.
    page.data.versionGroups = versionGroups(context, versions.releases)
    const view = packageView(context, sources.packages, signals, builtAt)
    page.data.packageView = view && {
      ...view, laravel: view.state === 'previous' ? laravelRange(facts?.laravel) : facts?.laravel?.join(' / ') || null,
      lastOfLine: view.state === 'previous' && isLastOfLine(active.name, context.version, versions.releases),
      // Generated archive pages state the commit date in their release table.
      date: view.state === 'archive' ? page.content.match(/^\| Commit date \| (\d{4}-\d{2}-\d{2}) \|$/m)?.[1] || null : null,
      install: facts && ['current', 'previous'].includes(view.state) ? installCommand(page.content, `offline-agency/${view.name}`) : null,
    }
    if (route === '/') page.data.homeProjects = homeProjects(catalog(sources.packages).projects, sources.packages, versions.releases, signals, builtAt)
    const releasePage = release?.pages.find(item => item.route === route)
    page.data.editPath = releasePage ? (release.commit === source?.commit ? releasePage.source : releasePage.file) : page.filePathRelative
    // Imported pages are corrected in the package, where the next release takes them from.
    const imported = view?.state === 'current' && page.frontmatter.importedFrom
    page.data.editUrl = imported ? `${active.repository}/edit/${active.defaultBranch}/${imported}` : page.data.editPath ? `https://github.com/offline-agency/oa-doc-osp/edit/master/${page.data.editPath}` : null
    page.data.revisedOn = history[route]?.changedOn || null
    page.data.headers = page.headers
    if (!policy.redirect && route !== '/404.html') {
      page.frontmatter.head.push(...socialHead({ canonical: policy.canonical, title, description, home: route === '/' }))
      page.frontmatter.head.push(['script', { type: 'application/ld+json' }, jsonLd(structuredData(page, { canonical: policy.canonical, title, description, crumbs, facts, context, release, source, revisedOn: history[route]?.changedOn }))])
    }
  },
  onGenerated(app) {
    // Plain Markdown next to every page, used by "Copy as Markdown".
    for (const page of app.pages) {
      if (page.path === '/' || page.path === '/404.html' || page.data.documentationSeo?.redirect) continue
      const file = app.dir.dest(`${page.path.slice(1)}index.md`)
      mkdirSync(dirname(file), { recursive: true })
      writeFileSync(file, markdownCopy(page.content))
    }
  },
  onPrepared(app) {
    // The official search plugin preserves app.pages order in its generated index.
    // Rank before that plugin's onPrepared hook; retain stable archives and next.
    app.pages.sort((left, right) => (left.data.documentationSearchRank ?? 1) - (right.data.documentationSearchRank ?? 1))
  },
}
export default defineUserConfig({
  lang: 'en', title: 'Documentation | OFFLINE Agency',
  description: siteDescription,
  base: '/',
  head: [['link', { rel: 'icon', href: '/favicon.png' }], ...scriptFlag],
  pagePatterns: ['**/*.md', '!node_modules/**', '!maintenance/**', '!scripts/**', '!**/AGENTS.md'],
  bundler: viteBundler(),
  theme: defaultTheme({
    logo: '/oa-eb.png', colorMode: 'light', colorModeSwitch: false,
    repo: 'offline-agency/oa-doc-osp', editLink: false, contributors: false, lastUpdated: true,
    // Header, sidebar and home come from .vuepress/layouts/Layout.vue; the theme still renders the 404 page.
    navbar: false, sidebar: false,
    // Publication metadata is provided by the shared registry/postbuild contract.
    // copyCode stays registered (disabling it breaks the theme's Sass imports) but matches no block:
    // client.mjs adds the template's labelled Copy button instead.
    themePlugins: { backToTop: false, linksCheck: false, seo: false, sitemap: false, copyCode: { selector: '[data-oa-copy-code-plugin]' }, prismjs: { theme: 'one-dark', lineNumbers: false } },
  }),
  plugins: [
    publication,
    searchPlugin({
      maxSuggestions: 10,
      isSearchable: page => page.frontmatter.search !== false && !(page.data.documentationVersion && !page.data.documentationVersion.snapshot) && !versions.redirects?.some(item => item.route === page.path),
      getExtraFields: page => [page.path.replaceAll('/', ' ').replaceAll('-', ' '), page.data.documentationVersion?.package || '', page.frontmatter.description || '', page.data.documentationVersion?.version || '', page.data.documentationVersion?.key || ''],
    }),
    // Archived READMEs are wrapped in "::: v-pre": VuePress 2 has no such container, so the markers were printed and {{ }} was compiled.
    markdownContainerPlugin({ type: 'v-pre', before: () => '<div v-pre>\n', after: () => '</div>\n' }),
    markdownContainerPlugin({ type: 'right', before: () => '<div class="custom-block right">', after: () => '</div>' }),
    markdownContainerPlugin({ type: 'theorem', before: info => `<div class="custom-block theorem"><p class="custom-block-title">${escape(info)}</p>`, after: () => '</div>' }),
  ],
  extendsMarkdown: md => {
    md.use(footnote)
    // Render the code-block Copy button at build time so hydration matches; client.mjs handles the click.
    const fence = md.renderer.rules.fence
    md.renderer.rules.fence = (...args) => fence(...args).replace(/^(<div class="language-[^>]*>)/, '$1<button type="button" class="copy-code" aria-label="Copy code">Copy</button>')
    // The layout renders each page's H1 in the title band; drop the Markdown one so pages keep exactly one H1.
    md.core.ruler.push('page-heading', state => {
      if (!state.env.filePathRelative || state.env.filePathRelative === 'README.md') return
      const index = state.tokens.findIndex(token => token.type === 'heading_open' && token.tag === 'h1')
      if (index < 0) return
      const inline = state.tokens[index + 1]
      // Keeps the removed heading's id, so existing #anchors still resolve.
      const text = inline.children.filter(token => ['text', 'code_inline'].includes(token.type)).map(token => token.content).join('').trim()
      state.env.pageHeading = { text, anchor: state.tokens[index].attrGet('id') }
      state.tokens.splice(index, 3)
    })
    // Small tables become label/value blocks on phones; the labels come from the header row.
    md.core.ruler.push('table-labels', state => {
      let labels = [], column = 0, table = null
      for (let i = 0; i < state.tokens.length; i++) {
        const token = state.tokens[i]
        if (token.type === 'table_open') { table = token; labels = [] }
        if (token.type === 'th_open') labels.push(state.tokens[i + 1].children.map(child => child.content).join('').trim())
        if (token.type === 'thead_close' && labels.length <= 3) table.attrJoin('class', 'stacked')
        if (token.type === 'tr_open') column = 0
        if (token.type === 'td_open' && labels.length <= 3) token.attrSet('data-label', labels[column++] || '')
      }
    })
  },
})
