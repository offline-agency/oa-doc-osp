<script setup>
defineProps({ name: { type: String, required: true }, size: { type: Number, default: 16 } })
const PATHS = {
  external: 'M5 19 19 5M8 5h11v11', download: 'M12 4v11m-5-5 5 5 5-5M5 20h14', star: 'M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', check: 'M4 12.5l5 5L20 6.5', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
  menu: 'M4 7h16M4 12h16M4 17h16', close: 'M6 6l12 12M18 6 6 18', down: 'M6 9l6 6 6-6', up: 'M12 19V5M6 11l6-6 6 6',
}
</script>
<template>
  <svg class="ui-icon" :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="PATHS[name]" /></svg>
</template>
