<script setup>
import { computed, onMounted, ref } from 'vue'
import { usePageData, useRoute } from 'vuepress/client'
import ExternalLink from './ExternalLink.vue'
// One notice about the version being read, plus the missing-topic message after a version change.
const page = usePageData()
const route = useRoute()
const hydrated = ref(false)
onMounted(() => { hydrated.value = true })
const version = computed(() => page.value.documentationVersion)
const view = computed(() => page.value.packageView)
const unreleased = computed(() => version.value?.snapshot && version.value.channel === 'next')
const missingTopic = computed(() => hydrated.value ? route.query['missing-topic'] : null)
const currentRoute = computed(() => version.value?.currentRoute && version.value.currentRoute !== version.value.selected ? version.value.currentRoute : null)
const currentVersion = computed(() => {
  const label = page.value.versionGroups?.find(group => group.name === 'Current')?.options[0]?.label
  return label && label !== view.value?.version ? `, ${label}` : ''
})
const message = computed(() => {
  const v = version.value
  if (!v?.snapshot) return null
  if (v.archive) return v.archiveKind === 'generated-tag' || /generated from the repository/.test(v.archiveNote) ? `Archived ${view.value?.version || v.version}, generated from the repository.` : v.archiveNote
  if (!currentRoute.value) return null
  return view.value?.state === 'previous' ? `You are reading the ${view.value.line || view.value.version} guide.` : `Permanent page for ${view.value?.version || v.version}.`
})
</script>
<template>
  <div v-if="missingTopic || unreleased || message || view?.behind" class="version-notices">
    <p v-if="missingTopic" class="version-notice" role="status">“{{ missingTopic }}” is not covered in this version. This is its overview.</p>
    <p v-if="view?.behind" class="version-notice behind"><strong>{{ view.latest }} is out.</strong> This guide still describes {{ view.version }}. <ExternalLink :href="view.changes">See what changed</ExternalLink></p>
    <p v-if="unreleased" class="version-notice behind"><strong>Unreleased.</strong> Documented at commit {{ version.commit.slice(0, 7) }}. There is no published package to install.</p>
    <p v-else-if="message" class="version-notice"><strong>{{ message }}</strong> <a v-if="currentRoute" :href="currentRoute">Go to the current guide{{ currentVersion }}</a></p>
  </div>
</template>
