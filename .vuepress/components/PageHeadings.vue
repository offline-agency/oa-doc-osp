<script setup>
// Second-level headings always; third-level ones only under the section being read (all of them without JavaScript).
defineProps({ headings: { type: Array, required: true }, active: { type: String, default: '' }, section: { type: String, default: '' } })
</script>
<template>
  <ul class="page-headings">
    <li v-for="header in headings" :key="header.slug">
      <a :href="'#' + header.slug" :class="{ active: active === header.slug }" :aria-current="active === header.slug ? 'location' : null">{{ header.title }}</a>
      <ul v-if="header.children?.length" class="sub-headings" :class="{ open: section === header.slug }">
        <li v-for="child in header.children" :key="child.slug"><a :href="'#' + child.slug" :class="{ active: active === child.slug }" :aria-current="active === child.slug ? 'location' : null">{{ child.title }}</a></li>
      </ul>
    </li>
  </ul>
</template>
