<script setup>
import { nextTick, ref } from 'vue'
import { withBase } from 'vuepress/client'
import ExternalLink from './ExternalLink.vue'
import GuideSearch from './GuideSearch.vue'
import UiIcon from './UiIcon.vue'
// Shared site header; below 900px search and links open as panels from two buttons.
const props = defineProps({ panel: { type: String, default: '' }, search: { type: Boolean, default: true } })
const emit = defineEmits(['toggle'])
const guideSearch = ref(null)
function toggle(name) {
  emit('toggle', name)
  if (name === 'search' && props.panel !== 'search') nextTick(() => guideSearch.value?.focus())
}
</script>
<template>
  <header class="site-header" :class="{ 'with-search': search }">
    <a class="site-brand" :href="withBase('/')">
      <img :src="withBase('/oa-eb.png')" alt="OFFLINE Agency" width="160" height="28">
      <span>Documentation</span>
    </a>
    <button v-if="search" type="button" class="site-toggle" aria-label="Search" aria-controls="site-search" :aria-expanded="panel === 'search' ? 'true' : 'false'" @click="toggle('search')"><UiIcon name="search" :size="20" /></button>
    <button type="button" class="site-toggle" aria-label="Menu" aria-controls="site-navigation" :aria-expanded="panel === 'menu' ? 'true' : 'false'" @click="toggle('menu')"><UiIcon :name="panel === 'menu' ? 'close' : 'menu'" :size="20" /></button>
    <div v-if="search" id="site-search" class="site-search" :class="{ open: panel === 'search' }"><GuideSearch ref="guideSearch" /></div>
    <nav id="site-navigation" class="site-nav" :class="{ open: panel === 'menu' }" aria-label="Site">
      <a :href="withBase('/#current')">Projects</a>
      <a :href="withBase('/open-source-philosophy/')">Open source</a>
      <ExternalLink href="https://github.com/offline-agency">GitHub</ExternalLink>
      <ExternalLink href="https://offlineagency.it">offlineagency.it</ExternalLink>
    </nav>
  </header>
</template>
