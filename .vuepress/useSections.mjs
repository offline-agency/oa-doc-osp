import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { usePageData, useRoute } from 'vuepress/client'
// Headings of the open page and the one being read.
export function useSections() {
  const page = usePageData()
  const route = useRoute()
  const active = ref('')
  const headings = computed(() => (page.value.headers || []).filter(header => header.level === 2))
  const section = computed(() => headings.value.find(header => header.slug === active.value || header.children?.some(child => child.slug === active.value)))
  let frame = 0
  function spy() {
    frame = 0
    let id = headings.value[0]?.slug || ''
    for (const header of headings.value.flatMap(item => [item, ...(item.children || [])])) {
      const node = document.getElementById(header.slug)
      if (node && node.getBoundingClientRect().top < 130) id = header.slug
    }
    active.value = id
  }
  const schedule = () => { frame ||= requestAnimationFrame(spy) }
  onMounted(() => { window.addEventListener('scroll', schedule, { passive: true }); spy() })
  onBeforeUnmount(() => { window.removeEventListener('scroll', schedule); cancelAnimationFrame(frame) })
  watch(() => route.path, () => nextTick(spy))
  return { headings, active, section }
}
