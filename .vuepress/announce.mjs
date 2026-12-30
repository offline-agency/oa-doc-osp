// One live region in the layout tells screen readers about changes that are only visual.
let timer
export function announce(message) {
  const region = document.getElementById('page-status')
  if (!region) return
  clearTimeout(timer)
  region.textContent = ''
  timer = setTimeout(() => {
    region.textContent = message
    // Emptied afterwards, so nobody finds an old message while browsing the page.
    timer = setTimeout(() => { region.textContent = '' }, 5000)
  }, 50)
}
