<script setup>
import { computed, ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { Content, usePageData, usePageFrontmatter, useRoute } from 'vuepress/client'
import SiteHeader from '../components/SiteHeader.vue'
import SiteFooter from '../components/SiteFooter.vue'
import BrandHome from '../components/BrandHome.vue'
import DocSidebar from '../components/DocSidebar.vue'
import PageTitle from '../components/PageTitle.vue'
import PackagePanel from '../components/PackagePanel.vue'
import ProjectFacts from '../components/ProjectFacts.vue'
import DocPager from '../components/DocPager.vue'
import BackToTop from '../components/BackToTop.vue'
import { useSections } from '../useSections.mjs'
const page = usePageData()
const frontmatter = usePageFrontmatter()
const route = useRoute()
const home = computed(() => !!frontmatter.value.home)
const panel = ref('')
const { headings, active, section } = useSections()
// Guides with many pages keep them on the left and move the page's own headings to the right column.
const separate = computed(() => (page.value.docNav?.length || 0) > 3)
const sections = computed(() => ({ headings: headings.value, active: active.value, section: section.value, separate: separate.value }))
function followAlias() {
  // Load the generated redirect document so historic anchors use the same map
  // for a direct request and SPA navigation. The dev server has no generated
  // redirect documents (postbuild writes them), so reloading would serve this
  // same page again in a loop: go straight to the versioned target instead.
  const target = page.value.documentationSeo?.redirect
  if (target) window.location.replace(import.meta.env.DEV ? target + window.location.hash : route.fullPath)
}
const toggle = name => { panel.value = panel.value === name ? '' : name }
const closeOnEscape = event => { if (event.key === 'Escape') panel.value = '' }
onMounted(() => { followAlias(); document.addEventListener('keydown', closeOnEscape) })
onBeforeUnmount(() => document.removeEventListener('keydown', closeOnEscape))
watch(() => route.fullPath, () => { panel.value = ''; followAlias() }, { flush: 'post' })
</script>
<template>
  <div class="oa-site" :class="[frontmatter.pageClass, { 'is-home': home }]">
    <SiteHeader :panel="panel" :search="!home" @toggle="toggle" />
    <BrandHome v-if="home" />
    <div v-else class="doc-layout">
      <DocSidebar v-bind="sections" />
      <main class="doc-main">
        <PageTitle />
        <article class="doc-body">
          <div vp-content><Content /></div>
          <ProjectFacts />
          <DocPager />
        </article>
      </main>
      <PackagePanel v-bind="sections" />
    </div>
    <SiteFooter />
    <BackToTop />
  </div>
</template>
