import '@fontsource-variable/roboto/wght.css'
import '@fontsource-variable/roboto/wght-italic.css'
import '@fontsource-variable/roboto-mono/wght.css'
import { onMounted } from 'vue'
import { defineClientConfig, resolvers } from 'vuepress/client'
import { announce } from './announce.mjs'
import Layout from './layouts/Layout.vue'
import NotFound from './layouts/NotFound.vue'
// Copy buttons are rendered with each code block; one delegated listener copies the block's code.
function copyCode(event) {
  const button = event.target.closest?.('.copy-code')
  if (!button) return
  const code = button.parentElement.querySelector('pre')?.innerText || ''
  navigator.clipboard.writeText(code).then(() => { button.textContent = 'Copied'; announce('Copied') }, () => { button.textContent = 'Copy failed'; announce('Copy failed') })
  setTimeout(() => { button.textContent = 'Copy' }, 1600)
}
// Build-time titles avoid a duplicated site suffix; keep SSR and SPA navigation identical.
const defaultHeadTitle = resolvers.resolvePageHeadTitle
resolvers.resolvePageHeadTitle = (page, site) => page.headTitle || defaultHeadTitle(page, site)
export default defineClientConfig({
  layouts: { Layout, NotFound },
  setup() {
    onMounted(() => { document.addEventListener('click', copyCode) })
  },
})
