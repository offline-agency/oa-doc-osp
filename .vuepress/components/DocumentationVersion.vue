<script setup>
import { computed } from 'vue'
import { usePageData, useRoute, useRouter } from 'vuepress/client'
import { announce } from '../announce.mjs'
// Version selector grouped by current, previous and archived releases; links remain available without JavaScript.
const page = usePageData()
const route = useRoute()
const router = useRouter()
const version = computed(() => page.value.documentationVersion)
const groups = computed(() => page.value.versionGroups || [])
const options = computed(() => groups.value.flatMap(group => group.options))
// The no-JavaScript fallback is markup inside <noscript>, which browsers with JavaScript parse as text, so it is set as HTML.
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const fallback = computed(() => `<ul class="version-links" aria-label="Available versions">${options.value.map(option => `<li><a href="${escape(option.href)}">${escape(option.label)}</a></li>`).join('')}</ul>`)
function navigate(value) {
  const option = options.value.find(item => item.route === value), target = option?.href || value
  if (target !== route.fullPath) router.push(target).then(() => announce(`Showing ${option?.label || 'the selected version'}`))
}
</script>
<template>
  <nav v-if="version && groups.length" class="documentation-version" aria-label="Documentation versions">
    <label><span>Version</span>
      <select :value="version.selected" @change="navigate($event.target.value)">
        <optgroup v-for="group in groups" :key="group.name" :label="group.name">
          <option v-for="option in group.options" :key="option.route" :value="option.route" :selected="option.route === version.selected">{{ option.label }}</option>
        </optgroup>
      </select>
    </label>
    <noscript v-html="fallback" />
  </nav>
</template>
