<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { RouteLink, usePageData, useRoute, withBase } from 'vuepress/client'
import DocumentationVersion from './DocumentationVersion.vue'
import PageHeadings from './PageHeadings.vue'
import UiIcon from './UiIcon.vue'
// Package, version and sections. On phones the sections become a bar that stays in view while reading.
const props = defineProps({ headings: { type: Array, required: true }, active: String, section: Object, separate: Boolean })
const page = usePageData()
const route = useRoute()
const open = ref(false)
const bar = ref(null)
const nav = ref(null)
const groups = computed(() => page.value.navGroups || [])
const view = computed(() => page.value.packageView)
const current = computed(() => groups.value.flatMap(group => group.pages).find(item => item.link === route.path))
const reading = computed(() => props.section?.children?.find(child => child.slug === props.active) || props.section)
const barText = computed(() => reading.value?.title || current.value?.text || '')
function close(event) { open.value = false; if (event?.type === 'keydown') bar.value?.focus() }
// The open list covers the article, so it closes when keyboard focus leaves it.
function leave(event) { if (event.relatedTarget && !nav.value?.contains(event.relatedTarget)) open.value = false }
watch(() => route.fullPath, () => { open.value = false })
// Keeps the current entry in view inside the side column, without moving the page.
watch(() => [props.active, route.path], () => nextTick(() => {
  const panel = nav.value?.closest('.doc-side'), item = nav.value?.querySelector('.active, .current')
  if (!panel || !item || panel.scrollHeight <= panel.clientHeight) return
  const box = panel.getBoundingClientRect(), row = item.getBoundingClientRect()
  if (row.top < box.top + 16) panel.scrollTop -= box.top + 16 - row.top
  else if (row.bottom > box.bottom - 16) panel.scrollTop += row.bottom - box.bottom + 16
}))
</script>
<template>
  <aside class="doc-side" aria-label="Documentation">
    <div class="doc-side-head">
      <a class="all-projects" :href="withBase('/')">← All projects</a>
      <template v-if="view">
        <strong class="package-name">{{ view.name }}</strong>
        <DocumentationVersion />
        <a v-if="view.upgrade && view.state === 'current' && page.projectFacts" class="upgrade-link" :href="view.upgrade.local || view.upgrade.href">Upgrade from {{ view.upgrade.from }}</a>
      </template>
    </div>
    <div v-if="groups.length || headings.length" ref="nav" class="doc-sections" :class="{ open }" @keydown.escape="close" @focusout="leave">
      <button ref="bar" type="button" class="section-bar" aria-controls="doc-section-list" :aria-expanded="open ? 'true' : 'false'" @click="open = !open">
        <span>{{ groups.length && !section ? 'Pages' : 'On this page' }}</span><strong>{{ barText }}</strong><UiIcon name="down" :size="18" />
      </button>
      <div id="doc-section-list" class="section-list">
        <nav v-if="groups.length" class="page-groups" aria-label="Pages">
          <template v-for="group in groups" :key="group.title">
            <p v-if="group.title || !separate" class="side-title">{{ group.title || 'Pages' }}</p>
            <ul><li v-for="item in group.pages" :key="item.link"><RouteLink :to="item.link" :class="{ current: item.link === route.path }" :aria-current="item.link === route.path ? 'page' : null">{{ item.text }}</RouteLink></li></ul>
          </template>
        </nav>
        <nav v-if="headings.length" :class="{ 'only-small': separate }" aria-label="On this page">
          <p class="side-title" :class="{ 'section-title': !groups.length }">On this page</p>
          <PageHeadings :headings="headings" :active="active" :section="section?.slug" @click="open = false" />
        </nav>
      </div>
    </div>
  </aside>
</template>
