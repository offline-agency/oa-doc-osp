<script setup>
import { ref } from 'vue'
import { withBase } from 'vuepress/client'
import SiteFooter from '../components/SiteFooter.vue'
import SiteHeader from '../components/SiteHeader.vue'
const panel = ref('')
</script>
<template>
  <div class="oa-site">
    <SiteHeader :panel="panel" @toggle="panel = panel === $event ? '' : $event" />
    <main class="not-found">
      <h1>Page not found</h1>
      <p>This address does not match any guide. Search the guides above, or start from the list of projects.</p>
      <a class="button primary" :href="withBase('/')">All projects</a>
    </main>
    <SiteFooter />
  </div>
</template>
