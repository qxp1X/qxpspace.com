const root = document.documentElement
const change = document.querySelector<HTMLButtonElement>('#theme')!
const themeKey = 'qxp-theme'
try {
  const saved = sessionStorage.getItem(themeKey)
  if (saved === 'dark' || saved === 'light') root.dataset.theme = saved
} catch {
  // Keep the system preference when the browser blocks storage.
}
change.hidden = false
change.addEventListener('click', () => {
  const dark = getComputedStyle(root).colorScheme === 'dark'
  root.dataset.theme = dark ? 'light' : 'dark'
  try {
    sessionStorage.setItem(themeKey, root.dataset.theme)
  } catch {
    // The control still works for the current page.
  }
})
