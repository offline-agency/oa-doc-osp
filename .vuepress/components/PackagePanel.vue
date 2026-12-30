<script setup>
import { computed, reactive, ref, onMounted, watch } from 'vue'
import { usePageData, useRoute } from 'vuepress/client'
import { downloads, repository, formatCount, formatDate, plural } from '../stats.mjs'
import ExternalLink from './ExternalLink.vue'
import { announce } from '../announce.mjs'
import PageHeadings from './PageHeadings.vue'
import UiIcon from './UiIcon.vue'
// Right column: page actions, package facts for the version being read, and contact.
defineProps({ headings: { type: Array, required: true }, active: String, section: Object, separate: Boolean })
const page = usePageData()
const route = useRoute()
const view = computed(() => page.value.packageView)
const facts = computed(() => page.value.projectFacts)
const overview = computed(() => !!facts.value)
const live = reactive({ downloads: null, stars: null })
const copied = ref('')
const tests = computed(() => view.value?.state === 'current' && facts.value?.ciResult?.status === 'passed' ? facts.value.ciResult : null)
const editUrl = computed(() => page.value.editPath && `https://github.com/offline-agency/oa-doc-osp/edit/master/${page.value.editPath}`)
const issueUrl = computed(() => `https://github.com/offline-agency/oa-doc-osp/issues/new?title=${encodeURIComponent(`Docs: ${route.path}`)}`)
const canCopy = computed(() => !page.value.documentationSeo?.redirect)
async function copyPage() {
  try {
    const response = await fetch(`${route.path}index.md`)
    const text = await response.text()
    if (!response.ok || /^\s*<!doctype/i.test(text)) throw new Error('No Markdown copy')
    await navigator.clipboard.writeText(text)
    copied.value = 'Copied'
  } catch { copied.value = 'Copy failed' }
  announce(copied.value === 'Copied' ? 'Page copied as Markdown' : copied.value)
  setTimeout(() => { copied.value = '' }, 1600)
}
async function load() {
  Object.assign(live, { downloads: view.value?.downloads ?? null, stars: view.value?.stars ?? null })
  if (!overview.value || view.value?.state !== 'current') return
  const { name } = view.value
  const [total, repo] = await Promise.all([view.value.packagist ? downloads(view.value.packagist) : null, repository(view.value.repository.replace('https://github.com/', ''))])
  if (view.value?.name !== name) return
  if (typeof total === 'number') live.downloads = total
  if (typeof repo?.stars === 'number') live.stars = repo.stars
}
Object.assign(live, { downloads: view.value?.downloads ?? null, stars: view.value?.stars ?? null })
onMounted(load)
watch(() => page.value.path, load)
</script>
<template>
  <aside class="doc-panel" aria-label="Page and package">
    <section v-if="separate && headings.length" class="only-wide">
      <h2>On this page</h2>
      <PageHeadings :headings="headings" :active="active" :section="section?.slug" />
    </section>
    <section>
      <h2>This page</h2>
      <button v-if="canCopy" type="button" class="button secondary copy-page" @click="copyPage">{{ copied || 'Copy as Markdown' }}</button>
      <ul class="link-list">
        <li v-if="editUrl"><ExternalLink :href="editUrl">Edit on GitHub</ExternalLink></li>
        <li><ExternalLink :href="issueUrl">Report an issue</ExternalLink></li>
      </ul>
    </section>
    <section v-if="view?.replacedBy">
      <h2>Replaced by</h2>
      <p><a class="strong" :href="view.replacedBy.route">{{ view.replacedBy.name }}</a></p>
      <p>{{ view.replacedBy.text }}</p>
      <p v-if="view.replacedBy.migrate"><a :href="view.replacedBy.migrate">How to migrate</a></p>
    </section>
    <section v-if="view && view.state === 'current'">
      <h2>About this package</h2>
      <dl class="version-bars">
        <div><dt>Package</dt><dd><i class="bar" />{{ view.latest }}</dd></div>
        <div><dt>Guide</dt><dd><i class="bar guide" :class="{ behind: view.behind }" />{{ view.version }}</dd></div>
      </dl>
      <ul v-if="overview" class="signals">
        <li v-if="live.downloads"><UiIcon name="download" />{{ plural(live.downloads, 'download') }}</li>
        <li v-if="live.stars"><UiIcon name="star" />{{ plural(live.stars, 'star') }}</li>
        <li v-if="tests"><UiIcon name="check" /><a v-if="tests.url" :href="tests.url">Tests passed on {{ view.version }}</a><template v-else>Tests passed on {{ view.version }}</template></li>
        <li v-if="view.releasedOn"><UiIcon name="calendar" />{{ view.behind ? `${view.latest}:` : 'Released' }} {{ formatDate(view.releasedOn) }}</li>
      </ul>
      <p class="inline-links"><ExternalLink :href="view.repository">GitHub</ExternalLink> <ExternalLink v-if="view.packagist" :href="`https://packagist.org/packages/${view.packagist}`">Packagist</ExternalLink> <ExternalLink v-if="view.changelog" :href="view.changelog">Changelog</ExternalLink></p>
    </section>
    <section v-else-if="view">
      <h2>{{ { next: 'Source', legacy: 'This package' }[view.state] || 'This version' }}</h2>
      <dl class="version-facts">
        <div v-if="view.version"><dt>{{ view.state === 'legacy' ? 'Release' : 'Version' }}</dt><dd>{{ view.version }}</dd></div>
        <div v-if="view.state !== 'legacy'"><dt>Commit</dt><dd>{{ view.commit.slice(0, 7) }}</dd></div>
        <div v-if="view.date"><dt>Date</dt><dd>{{ formatDate(view.date) }}</dd></div>
        <div v-if="view.lastOfLine"><dt>Line</dt><dd>Last {{ view.line }} release</dd></div>
        <div v-if="view.state === 'next'"><dt>Release</dt><dd>None yet</dd></div>
        <div v-if="view.state === 'legacy'"><dt>Status</dt><dd>Legacy</dd></div>
      </dl>
      <p class="inline-links"><ExternalLink :href="view.repository">GitHub</ExternalLink> <ExternalLink v-if="view.packagist" :href="`https://packagist.org/packages/${view.packagist}`">Packagist</ExternalLink></p>
    </section>
    <section v-if="view?.upgrade && view.state !== 'current'">
      <h2>Moving to {{ view.upgrade.current }}</h2>
      <p v-if="view.upgrade.text">{{ view.upgrade.text }}</p>
      <p><a :href="view.upgrade.href">Upgrade from {{ view.upgrade.from }}</a></p>
    </section>
    <section v-if="overview && view?.news">
      <h2>{{ view.news.title }}</h2>
      <p>{{ view.news.text }}</p>
      <p><ExternalLink :href="view.news.url">Release notes</ExternalLink></p>
    </section>
    <section v-if="overview && view?.replaces">
      <h2>Replaces</h2>
      <p><a class="strong" :href="view.replaces.route">{{ view.replaces.name }}</a></p>
      <p v-if="view.replaces.text">{{ view.replaces.text }}</p>
    </section>
    <section v-if="view?.contact" class="contact">
      <h2>{{ view.contact.question }}</h2>
      <p>OFFLINE maintains this package and develops software for companies and public bodies.</p>
      <ExternalLink class="button primary" :href="view.contact.url">Talk to us</ExternalLink>
    </section>
  </aside>
</template>
