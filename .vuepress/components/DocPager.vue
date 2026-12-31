<script setup>
import { computed } from 'vue'
import { RouteLink, usePageData, useRoute } from 'vuepress/client'
import { formatDate } from '../stats.mjs'
// Previous/next in menu order, only where a neighbour exists; then the revision date.
const page = usePageData()
const route = useRoute()
const items = computed(() => (page.value.navGroups || []).flatMap(group => group.pages))
const index = computed(() => items.value.findIndex(item => item.link === route.path))
const prev = computed(() => index.value > 0 ? items.value[index.value - 1] : null)
const next = computed(() => index.value >= 0 ? items.value[index.value + 1] : null)
</script>
<template>
  <nav v-if="prev || next" class="doc-pager" aria-label="Previous and next page">
    <RouteLink v-if="prev" class="pager-link" :to="prev.link"><span>Previous</span><strong>{{ prev.text }}</strong></RouteLink>
    <RouteLink v-if="next" class="pager-link next" :to="next.link"><span>Next</span><strong>{{ next.text }}</strong></RouteLink>
  </nav>
  <p v-if="page.revisedOn" class="page-meta">Last updated {{ formatDate(page.revisedOn) }}</p>
</template>
