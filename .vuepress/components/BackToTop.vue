<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import UiIcon from './UiIcon.vue'
const shown = ref(false)
const progress = ref(0)
function update() {
  const room = document.documentElement.scrollHeight - window.innerHeight
  shown.value = window.scrollY > 400
  progress.value = room > 0 ? Math.min(1, window.scrollY / room) : 0
}
function toTop() {
  window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  document.querySelector('.site-brand')?.focus({ preventScroll: true })
}
onMounted(() => { window.addEventListener('scroll', update, { passive: true }); update() })
onBeforeUnmount(() => window.removeEventListener('scroll', update))
</script>
<template>
  <button v-show="shown" type="button" class="back-to-top" aria-label="Back to top" @click="toTop">
    <svg width="44" height="44" viewBox="0 0 44 44" fill="none" stroke-width="3" aria-hidden="true"><circle cx="22" cy="22" r="20" stroke="#c3ced5" /><circle cx="22" cy="22" r="20" stroke="#22706b" pathLength="1" stroke-dasharray="1" :stroke-dashoffset="1 - progress" transform="rotate(-90 22 22)" /></svg>
    <UiIcon name="up" :size="20" />
  </button>
</template>
