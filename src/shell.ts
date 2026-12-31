const root = document.documentElement
const change = document.querySelector<HTMLButtonElement>('#theme')!
change.hidden = false
change.addEventListener('click', () => {
  const dark = getComputedStyle(root).colorScheme === 'dark'
  root.dataset.theme = dark ? 'light' : 'dark'
})
