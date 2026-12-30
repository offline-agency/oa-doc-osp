<script setup>
import UiIcon from './UiIcon.vue'
defineProps({ href: { type: String, required: true } })
</script>
<template><a class="external" :href="href"><slot /><UiIcon name="external" :size="14" /></a></template>
