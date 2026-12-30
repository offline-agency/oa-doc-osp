<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { usePageData, usePageFrontmatter, useSiteData, withBase } from 'vuepress/client'
import ExternalLink from './ExternalLink.vue'
import ProjectIcon from './ProjectIcon.vue'
import UiIcon from './UiIcon.vue'
import { downloads, repository, formatDate, plural } from '../stats.mjs'

const data = usePageFrontmatter()
const page = usePageData()
const site = useSiteData()
const technologies = { php: 'PHP', javascript: 'JavaScript', postgresql: 'PostgreSQL' }
const statuses = { maintained: 'Maintained', next: 'Unreleased', legacy: 'Legacy' }
const sorts = { highlights: 'Highlights', downloads: 'Downloads', stars: 'Stars', release: 'Latest release', name: 'Name' }
const query = ref('')
const sort = ref('highlights')
const selected = reactive({ status: 'all', technology: 'all', topic: 'all' })
const live = reactive({ downloads: {}, stars: {} })
// Build-time figures first, refreshed in the browser when the public APIs answer.
const projects = computed(() => (page.value.homeProjects || []).map(project => ({
  ...project, downloads: live.downloads[project.name] ?? project.downloads ?? 0, stars: live.stars[project.name] ?? project.stars ?? 0,
})))
const topics = computed(() => [...new Set(projects.value.map(project => project.topic))].sort())
const placeholder = ref('Search by name or feature, e.g. invoice, sms, vue')
onMounted(() => {
  if (window.matchMedia('(max-width: 719px)').matches) placeholder.value = 'Search by name or feature'
  for (const project of page.value.homeProjects || []) {
    if (project.packagist) downloads(project.packagist).then(total => { if (typeof total === 'number') live.downloads[project.name] = total })
    if (project.github) repository(project.github).then(repo => { if (typeof repo?.stars === 'number') live.stars[project.name] = repo.stars })
  }
})
const current = computed(() => projects.value.filter(project => project.maintenanceStatus !== 'legacy'))
const best = (list, value) => list.reduce((top, item) => value(item) && (!top || value(item) > value(top)) ? item : top, null)
const awards = computed(() => {
  const result = {}
  const give = (project, label) => { if (project) (result[project.name] ||= []).push(label) }
  give(best(current.value, project => project.downloads), 'Most downloaded')
  give(best(current.value.filter(project => project.recent), project => project.releasedOn), 'Latest release')
  give(best(current.value, project => project.stars), 'Most starred')
  return result
})
const order = {
  highlights: (a, b) => !!awards.value[b.name] - !!awards.value[a.name] || b.downloads - a.downloads || a.name.localeCompare(b.name),
  downloads: (a, b) => b.downloads - a.downloads,
  stars: (a, b) => b.stars - a.stars || b.downloads - a.downloads,
  release: (a, b) => (b.releasedOn || '').localeCompare(a.releasedOn || ''),
  name: (a, b) => a.name.localeCompare(b.name),
}
const searchText = project => [project.name, project.title, project.details, project.topic, technologies[project.ecosystem], project.requirements].join(' ').toLowerCase()
const matches = computed(() => {
  const words = query.value.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return projects.value.filter(project =>
    (selected.status === 'all' || project.maintenanceStatus === selected.status) &&
    (selected.technology === 'all' || project.ecosystem === selected.technology) &&
    (selected.topic === 'all' || project.topic === selected.topic) &&
    words.every(word => searchText(project).includes(word)))
})
const shownCurrent = computed(() => matches.value.filter(project => project.maintenanceStatus !== 'legacy').sort(order[sort.value]))
const shownLegacy = computed(() => matches.value.filter(project => project.maintenanceStatus === 'legacy').sort(order.name))
const filtered = computed(() => !!query.value.trim() || Object.values(selected).some(value => value !== 'all'))
function reset() { query.value = ''; Object.assign(selected, { status: 'all', technology: 'all', topic: 'all' }) }
const hasSignals = project => project.downloads || project.stars || project.recent
</script>

<template>
  <main class="brand-home" aria-labelledby="main-title">
    <header class="home-band">
      <div class="home-width home-intro">
        <div>
          <h1 id="main-title">{{ data.heroText || site.title }}</h1>
          <p>{{ data.tagline || site.description }}</p>
        </div>
        <label class="search-field home-search">
          <UiIcon name="search" />
          <span class="visually-hidden">Search projects</span>
          <input v-model="query" type="search" :placeholder="placeholder" autocomplete="off">
        </label>
      </div>
    </header>
    <div class="home-width">
      <form class="project-filters" aria-label="Filter projects" @submit.prevent>
        <label><span>Status</span><select v-model="selected.status"><option value="all">All</option><option v-for="(label, value) in statuses" :key="value" :value="value">{{ label }}</option></select></label>
        <label><span>Technology</span><select v-model="selected.technology"><option value="all">All</option><option v-for="(label, value) in technologies" :key="value" :value="value">{{ label }}</option></select></label>
        <label><span>Category</span><select v-model="selected.topic"><option value="all">All</option><option v-for="topic in topics" :key="topic">{{ topic }}</option></select></label>
      </form>
      <p class="visually-hidden" role="status">{{ filtered ? `${matches.length} of ${projects.length} projects shown` : '' }}</p>

      <section v-if="shownCurrent.length || !matches.length" id="current" class="project-section" aria-labelledby="current-title">
        <div class="section-head">
          <h2 id="current-title">Current projects <span>{{ shownCurrent.length }}</span></h2>
          <button v-if="filtered" type="button" class="link-button" @click="reset">Reset filters</button>
          <label class="sort-by"><span>Sort by</span><select v-model="sort"><option v-for="(label, value) in sorts" :key="value" :value="value">{{ label }}</option></select></label>
        </div>
        <ul v-if="shownCurrent.length" class="projects">
          <li v-for="project in shownCurrent" :key="project.name" class="project" :class="{ awarded: awards[project.name] }">
            <p v-if="awards[project.name]" class="award">{{ awards[project.name].join(' · ') }}</p>
            <div class="project-body">
              <div class="project-head">
                <span class="icon-tile"><ProjectIcon :slug="project.name" /></span>
                <h3><a :href="withBase(project.link)">{{ project.name }}</a></h3>
                <span class="project-release">{{ project.release }}</span>
              </div>
              <p class="project-details">{{ project.details }}</p>
              <p class="tags">
                <span class="tag" :class="project.maintenanceStatus">{{ statuses[project.maintenanceStatus] }}</span>
                <span class="tag">{{ technologies[project.ecosystem] }}</span>
                <span class="tag">{{ project.topic }}</span>
                <span v-if="project.platform" class="platform">{{ project.platform }}</span>
              </p>
            </div>
            <ul v-if="hasSignals(project)" class="project-signals">
              <li v-if="project.downloads"><UiIcon name="download" />{{ plural(project.downloads, 'download') }}</li>
              <li v-if="project.stars"><UiIcon name="star" />{{ plural(project.stars, 'star') }}</li>
              <li v-if="project.recent"><UiIcon name="calendar" />Released {{ formatDate(project.releasedOn) }}</li>
            </ul>
          </li>
        </ul>
        <div v-else class="empty-projects">
          <p><strong>No project matches these filters.</strong></p>
          <button type="button" class="button secondary" @click="reset">Reset filters</button>
        </div>
      </section>

      <section v-if="shownLegacy.length" id="legacy" class="project-section" aria-labelledby="legacy-title">
        <div class="section-head"><h2 id="legacy-title">Legacy</h2><button v-if="filtered && !shownCurrent.length" type="button" class="link-button" @click="reset">Reset filters</button></div>
        <ul class="legacy-projects">
          <li v-for="project in shownLegacy" :key="project.name">
            <h3><a :href="withBase(project.link)">{{ project.name }}</a> <span>{{ project.release }}</span></h3>
            <p>{{ project.details }}<template v-if="project.replacedBy"><br>Replaced by <a :href="withBase(project.replacedBy.route)">{{ project.replacedBy.name }}</a></template></p>
          </li>
        </ul>
      </section>

      <section v-if="data.openSource" class="open-source" aria-labelledby="why-open-source">
        <div><h2 id="why-open-source">{{ data.openSource.title }}</h2><p>{{ data.openSource.intro }}</p></div>
        <div class="actions">
          <ExternalLink class="button primary" href="https://github.com/offline-agency">Contribute on GitHub</ExternalLink>
          <a class="button secondary" :href="withBase('/open-source-philosophy/')">Read our philosophy</a>
        </div>
      </section>

      <section v-if="data.work" class="our-work" aria-labelledby="our-work">
        <h2 id="our-work">From our work</h2>
        <ul>
          <li v-for="item in data.work" :key="item.product">
            <p class="kicker">{{ item.product }}, a product by OFFLINE</p>
            <h3>{{ item.title }}</h3>
            <p>{{ item.text }}</p>
            <p><ExternalLink :href="item.link">Discover how we built it</ExternalLink></p>
          </li>
        </ul>
      </section>
    </div>
  </main>
</template>
