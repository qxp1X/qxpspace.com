import './shell'
import { mountLab } from './lab'
import { guides } from './maps'
import { number, scenarios, stations, symbols } from './views'

const byId = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
const picker = byId<HTMLSelectElement>('picker')
const seek = byId<HTMLInputElement>('seek')
const play = byId('play')
const scene = document.querySelector<HTMLElement>('.scene')!
const path = document.querySelector<SVGPathElement>('#route')!
const packet = byId('packet')
const detail = byId('event')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const travelTime = 420
let map = 0
let example = 0
let position = 0
let playback = 0
let frame = 0
let distance = 0
let visible = false
let reveal: Animation | undefined

function mark(at: number) {
  distance = at
  const p = path.getPointAtLength(at * path.getTotalLength())
  // Project the point from the 1000 × 100 viewBox without scaling the marker.
  packet.style.left = p.x / 10 + '%'
  packet.style.top = p.y + '%'
  scene.style.setProperty('--travel', String(at * 100))
}

function connect(target: number) {
  cancelAnimationFrame(frame)
  const from = distance
  if (reduced.matches || !visible || from === target) return mark(target)
  const start = performance.now()
  function tick(now: number) {
    const t = Math.min(1, Math.max(0, (now - start) / travelTime))
    mark(from + (target - from) * (t * t * (3 - 2 * t)))
    if (t < 1) frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
}

function stop() {
  cancelAnimationFrame(playback)
  playback = 0
  play.innerHTML = position === 4
    ? symbols('replay') + 'Replay'
    : symbols('play') + '<span>Play<span class="flow-word"> flow</span></span>'
  scene.classList.remove('playing')
  if (detail.hasAttribute('aria-busy')) {
    byId('title').textContent = guides[map].scenarios[example].steps[position].title
    detail.removeAttribute('aria-busy')
  }
}

function show(next: number, advance = false) {
  if (next < 0 || next > 4) return
  position = next
  const step = guides[map].scenarios[example].steps[next]
  byId('stations').querySelectorAll('button').forEach((el, i) => {
    if (i === next) el.setAttribute('aria-current','step')
    else el.removeAttribute('aria-current')
    el.classList.toggle('past', i < next)
  })
  byId('index').textContent = number(next)
  byId('kind').textContent = number(next) + ' · ' + step.label
  byId('title').textContent = advance ? step.caption : step.title
  byId('body').textContent = step.body
  byId('output').textContent = step.output
  byId('prev').setAttribute('aria-disabled', String(next === 0))
  byId('next').setAttribute('aria-disabled', String(next === 4))
  seek.value = String(next + 1)
  seek.setAttribute('aria-valuetext', `${next + 1} of 5, ${step.label}`)
  seek.style.setProperty('--progress', next * 25 + '%')
  if (advance) mark(next / 4)
  else connect(next / 4)
  reveal?.cancel()
  if (visible && !reduced.matches) {
    reveal = detail.animate([{transform:'translateY(4px)'},{transform:'translateY(0)'}], {duration:150})
  }
  if (!advance) return stop()

  // Give longer notes more reading time. Never catch up by skipping a step after a slow frame.
  const words = [step.title, step.body, step.output].join(' ').split(/\s+/).length
  const hold = Math.min(1200, 800 + words * 8)
  let elapsed = 0
  let previous = 0
  function tick(now: number) {
    if (previous) elapsed += Math.min(now - previous, 100)
    previous = now
    if (elapsed >= hold) {
      if (next === 4) return stop()
      const progress = (elapsed - hold) / travelTime
      if (progress >= 1) return show(next + 1, true)
      if (!reduced.matches) mark((next + progress) / 4)
    }
    playback = requestAnimationFrame(tick)
  }
  playback = requestAnimationFrame(tick)
}

function choose(g: number, s: number, n: number, historyUpdate = true) {
  const guide = guides[g]
  const current = guide.scenarios[s]
  const sameGuide = g === map
  map = g
  example = s
  picker.value = String(map)
  document.querySelectorAll('[data-map]').forEach((el,i) => el.setAttribute('aria-pressed',String(i===map)))
  byId('map-title').textContent = guide.title
  byId('about').textContent = guide.description
  const cases = byId('cases')
  if (sameGuide && cases.contains(document.activeElement)) {
    cases.querySelectorAll('button').forEach((btn, i) => btn.setAttribute('aria-pressed',String(i === s)))
  } else cases.innerHTML = scenarios(g,s)
  cases.hidden = guide.scenarios.length < 2
  byId('stations').innerHTML = stations(g,s,n)
  const hash = '#' + guide.id + '-' + (s + 1)
  byId('text').setAttribute('href','/guide/' + hash)
  if (historyUpdate) history.replaceState(null, '', hash)
  show(Math.min(n,current.steps.length - 1))
  mountLab(g,s,index => choose(g,index,position))
}

function followLink(initial = false) {
  if (location.hash === '#lab') {
    choose(0,0,0,false)
    byId('lab').scrollIntoView()
    return
  }
  const [id, number] = location.hash.slice(1).split('-')
  const index = guides.findIndex(g => g.id === id)
  if (index < 0) {
    if (initial) choose(0,0,0,false)
    return
  }
  const choice = Number(number) - 1
  choose(index, guides[index].scenarios[choice] ? choice : 0, 0, false)
  document.querySelector('.atlas')!.scrollIntoView()
}

document.querySelector('.maps')!.addEventListener('click', event => {
  const button = (event.target as Element).closest<HTMLButtonElement>('[data-map]')
  if (button) choose(Number(button.dataset.map),0,0)
})
picker.onchange = () => choose(Number(picker.value),0,0)
byId('cases').onclick = event => {
  const button = (event.target as Element).closest<HTMLButtonElement>('[data-case]')
  if (button) choose(map,Number(button.dataset.case),position)
}
byId('stations').onclick = event => {
  const button = (event.target as Element).closest<HTMLButtonElement>('.station')
  if (button) show(Number(button.dataset.step))
}
byId('stations').onkeydown = event => {
  const buttons = Array.from(byId('stations').querySelectorAll('button'))
  const active = buttons.indexOf(event.target as HTMLButtonElement)
  const to = ({ ArrowLeft:active-1, ArrowRight:active+1, Home:0, End:4 } as Record<string,number>)[event.key]
  if (buttons[to]) {
    event.preventDefault()
    buttons[to].focus()
    show(to)
  }
}
seek.oninput = () => show(seek.valueAsNumber - 1)
byId('prev').onclick = () => show(position - 1)
byId('next').onclick = () => show(position + 1)
play.onclick = () => {
  if (playback) return suspend()
  cancelAnimationFrame(frame)
  if (scene.getBoundingClientRect().top < 0 || detail.getBoundingClientRect().bottom > innerHeight) {
    scene.scrollIntoView({block:'start', behavior:'instant'})
  }
  play.innerHTML = symbols('pause') + 'Pause'
  scene.classList.add('playing')
  // Announce the result or the paused step, not a queue of intermediate paragraphs.
  detail.setAttribute('aria-busy','true')
  show(position === 4 ? 0 : position, true)
}

function suspend() {
  stop()
  cancelAnimationFrame(frame)
  reveal?.cancel()
  mark(position / 4)
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting
  scene.classList.toggle('visible', visible)
  if (!visible) suspend()
}).observe(scene)
document.addEventListener('visibilitychange', () => { if (document.hidden) suspend() })
reduced.onchange = () => {
  if (!reduced.matches) return
  cancelAnimationFrame(frame)
  reveal?.cancel()
  mark(position / 4)
}
window.addEventListener('hashchange',() => followLink())
const status = byId('copy-status')
const selectedPrompt = () => byId(byId('scope').querySelector('[value="project"]:checked') ? 'project-prompt' : 'prompt')
byId('scope').onchange = () => { status.textContent = '' }
function bindCopy(button: string, status: HTMLElement, selectedPrompt: () => HTMLElement) {
  const copy = byId<HTMLButtonElement>(button)
  copy.onclick = async () => {
    if (copy.getAttribute('aria-disabled') === 'true') return
    copy.setAttribute('aria-disabled','true')
    status.textContent = ''
    const prompt = selectedPrompt()
    try {
      await navigator.clipboard.writeText(prompt.textContent!)
      if (prompt === selectedPrompt()) status.textContent = 'Copied'
    } catch {
      if (prompt !== selectedPrompt()) return
      prompt.focus({preventScroll:true})
      const range = document.createRange()
      range.selectNodeContents(prompt)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
      status.textContent = selection?.toString() === prompt.textContent
        ? 'Text selected. Copy it manually.'
        : 'Select the text above and copy it manually.'
    } finally {
      copy.removeAttribute('aria-disabled')
    }
  }
}
bindCopy('copy',status,selectedPrompt)
for (const id of ['brief-text','command']) {
  bindCopy('copy-'+id,byId(id+'-status'),()=>byId(id))
}
byId('try-filter').setAttribute('href','#lab')
byId('try-decision').setAttribute('href','#approvals-2')
followLink(true)
new IntersectionObserver(([entry]) => {
  byId('lab').classList.toggle('visible',entry.isIntersecting)
}).observe(byId('lab'))
