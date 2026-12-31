<script setup>
import { computed, nextTick, ref, onBeforeUnmount, onMounted, watch } from 'vue'
import { useRoute, useRouteLocale, useRouter, withBase } from 'vuepress/client'
import { useSearchIndex, useSearchSuggestions, useSuggestionsFocus } from '@vuepress/plugin-search/client'
import { baseTitle } from '../../scripts/site-metadata.mjs'
import UiIcon from './UiIcon.vue'
// Same index and matching as the official search plugin; results also name their package and version.
const LIMIT = 10
const route = useRoute()
const router = useRouter()
const index = useSearchIndex()
const query = ref('')
const open = ref(false)
const root = ref(null)
const input = ref(null)
const suggestions = useSearchSuggestions({ searchIndex: index, routeLocale: useRouteLocale(), query, maxSuggestions: ref(LIMIT) })
const { focusIndex, focusNext, focusPrev } = useSuggestionsFocus(suggestions)
const results = computed(() => suggestions.value.map(item => {
  const entry = index.value.find(page => page.path === item.link.split('#')[0])
  const [, name = '', , version = ''] = entry?.extraFields || []
  return { link: item.link, title: item.header || baseTitle(item.title), page: item.header ? baseTitle(item.title) : '', source: [name, /^\d/.test(version) ? `v${version}` : version].filter(Boolean).join(' ') + (item.title.startsWith('Archived ') ? ', archived' : '') }
}))
const shown = computed(() => open.value && !!query.value.trim())
const count = computed(() => {
  const total = results.value.length
  return total === LIMIT ? `First ${LIMIT} results` : total ? `${total} result${total === 1 ? '' : 's'}` : `No guide matches “${query.value.trim()}”.`
})
function clear() { query.value = ''; input.value?.focus() }
function go(link) { open.value = false; query.value = ''; router.push(link) }
function onKeydown(event) {
  if (event.key === 'Escape') { if (shown.value) event.stopPropagation(); open.value = false }
  else if (event.key === 'ArrowDown' && results.value.length) { event.preventDefault(); focusNext() }
  else if (event.key === 'ArrowUp' && results.value.length) { event.preventDefault(); focusPrev() }
  else if (event.key === 'Enter') { event.preventDefault(); const item = results.value[focusIndex.value]; if (item) go(item.link) }
}
function onFocusout(event) { if (!root.value?.contains(event.relatedTarget)) open.value = false }
// "/" and "s" focus the search, as before.
function shortcut(event) {
  if (!['/', 's'].includes(event.key) || event.ctrlKey || event.metaKey || event.altKey || event.target.closest?.('input, textarea, select, [contenteditable]')) return
  if (!input.value?.offsetParent) return
  event.preventDefault(); input.value.focus()
}
onMounted(() => document.addEventListener('keydown', shortcut))
onBeforeUnmount(() => document.removeEventListener('keydown', shortcut))
watch(focusIndex, index => nextTick(() => { if (shown.value) document.getElementById(`guide-result-${index}`)?.scrollIntoView({ block: 'nearest' }) }))
watch(query, () => { focusIndex.value = 0; open.value = true })
watch(() => route.path, () => { open.value = false })
defineExpose({ focus: () => input.value?.focus() })
</script>
<template>
  <form ref="root" class="guide-search" role="search" @submit.prevent @focusout="onFocusout">
    <label class="search-field">
      <UiIcon name="search" />
      <span class="visually-hidden">Search the guides</span>
      <input ref="input" v-model="query" type="search" placeholder="Search the guides" autocomplete="off" spellcheck="false" role="combobox" aria-autocomplete="list" aria-controls="guide-search-results"
             :aria-expanded="shown ? 'true' : 'false'" :aria-activedescendant="shown && results.length ? `guide-result-${focusIndex}` : undefined" @focus="open = true" @keydown="onKeydown">
    </label>
    <p class="visually-hidden" role="status">{{ shown ? count : '' }}</p>
    <div v-show="shown" class="search-panel">
      <p class="search-count" :class="{ none: !results.length }" aria-hidden="true">{{ shown ? count : '' }}</p>
      <ul id="guide-search-results" role="listbox" aria-label="Guides">
        <li v-for="(item, i) in results" :id="`guide-result-${i}`" :key="item.link" role="option" :aria-selected="i === focusIndex ? 'true' : 'false'">
          <a :href="withBase(item.link)" tabindex="-1" @mouseenter="focusIndex = i" @mousedown.prevent @click.exact.prevent="go(item.link)">
            <span><strong>{{ item.title }}</strong><small v-if="item.page">{{ item.page }}</small></span>
            <span class="search-source">{{ item.source }}</span>
          </a>
        </li>
      </ul>
      <p v-if="shown && !results.length" class="search-empty">Search covers titles, headings and descriptions of the guides. <button type="button" class="link-button" @click="clear">Clear search</button></p>
    </div>
  </form>
</template>
