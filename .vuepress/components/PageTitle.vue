<script setup>
import { computed } from 'vue'
import { usePageData, usePageFrontmatter } from 'vuepress/client'
import PageBreadcrumbs from './PageBreadcrumbs.vue'
import VersionNotices from './VersionNotices.vue'
import ExternalLink from './ExternalLink.vue'
// Title band. Package overviews add status, summary, release facts and the install command.
const page = usePageData()
const frontmatter = usePageFrontmatter()
const facts = computed(() => page.value.projectFacts)
const view = computed(() => page.value.packageView)
const older = computed(() => ['previous', 'archive'].includes(view.value?.state))
const status = computed(() => ({ previous: ['Previous version', 'older'], archive: ['Archived', 'older'], legacy: ['Legacy', 'legacy'], next: ['Unreleased', 'next'] }[view.value?.state] || [facts.value?.status, 'maintained']))
const title = computed(() => {
  if (!facts.value) return page.value.heading?.text || page.value.title
  const { version, state } = view.value || {}, heading = state === 'legacy' ? facts.value.heading.split(' — ')[0] : facts.value.heading
  return older.value && version && !heading.includes(version.replace(/^v/, '')) ? `${heading.replace(/(?<!\bAPI) v\d+(\.\d+)*$/, '')} ${version}` : heading
})
const lead = computed(() => view.value?.lead ? view.value.lead : view.value?.state === 'archive' ? null : view.value?.state === 'current' ? facts.value?.purpose || frontmatter.value.description : frontmatter.value.description)
const strip = computed(() => {
  const f = facts.value, state = view.value?.state
  // The right column already carries these facts for archived, legacy and unreleased guides.
  if (['archive', 'legacy', 'next'].includes(state)) return []
  return [
    f.release && state !== 'previous' && { label: 'Release', value: view.value?.version || f.release, href: f.releaseUrl },
    f.php && { label: 'PHP', value: f.php }, f.laravel && { label: 'Laravel', value: view.value?.laravel || f.laravel.join(' / ') },
    f.license && { label: 'License', value: f.license.spdx, href: f.license.url },
  ].filter(Boolean)
})
</script>
<template>
  <div class="title-band">
    <PageBreadcrumbs v-if="frontmatter.pageType !== 'AboutPage'" />
    <section v-if="facts" class="package-hero">
      <div class="tags">
        <span v-if="status[0]" class="tag" :class="status[1]">{{ status[0] }}</span>
        <span v-if="facts.technology" class="tag plain">{{ facts.technology }}</span>
        <span v-if="view?.topic" class="tag plain">{{ view.topic }}</span>
      </div>
      <h1 :id="page.heading?.anchor" :class="{ smaller: older }">{{ title }}</h1>
      <p v-if="lead" class="package-lead">{{ lead }}</p>
      <dl v-if="strip.length" class="package-strip">
        <div v-for="item in strip" :key="item.label"><dt>{{ item.label }}</dt><dd><a v-if="item.href" :href="item.href">{{ item.value }}</a><template v-else>{{ item.value }}</template></dd></div>
      </dl>
      <p v-if="view?.usedIn" class="used-in"><span>Used in production: </span><template v-for="(item, i) in view.usedIn" :key="item.name">{{ i ? ', ' : '' }}<ExternalLink v-if="item.url" :href="item.url">{{ item.name }}</ExternalLink><template v-else>{{ item.name }}</template>{{ item.note ? ` (${item.note})` : '' }}</template></p>
      <div v-if="view?.install" class="install-command">
        <pre tabindex="0"><code>{{ view.install }}</code></pre>
        <button type="button" class="copy-code" aria-label="Copy install command">Copy</button>
      </div>
    </section>
    <h1 v-else :id="page.heading?.anchor" class="smaller">{{ title }}</h1>
    <VersionNotices />
  </div>
</template>
