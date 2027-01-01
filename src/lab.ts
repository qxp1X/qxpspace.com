import { guides } from './maps'

const shows = [
  ['Blue tent', 'Fri', true], ['Spin cycle', 'Fri', false], ['Wild rain', 'Fri', false],
  ['Side B', 'Sat', true], ['Drum loop', 'Sat', false], ['Nowhere', 'Sat', false],
] as const

function mountSchedule(lab: HTMLElement) {
  lab.innerHTML = `<div><div class="eyebrow">Try it here</div><h3>Filter the six shows</h3>
    <div role="group" aria-label="Schedule filters">
      <button aria-pressed="false">Free shows</button>
      <button aria-pressed="false">Saturday</button>
      <button>Clear all</button>
    </div></div>
    <div class="outcome" aria-live="polite" aria-atomic="true"></div>`
  const [price,day,clear] = lab.querySelectorAll('button')
  let freeOnly = false
  let saturday = false
  function render() {
    price.setAttribute('aria-pressed',String(freeOnly))
    day.setAttribute('aria-pressed',String(saturday))
    const match = shows.filter(([, date, free]) => (!saturday || date === 'Sat') && (!freeOnly || free))
    lab.querySelector('.outcome')!.innerHTML = `<b>${match.length} of 6 shows</b><div class="tickets">${match.map(([name,date,free]) =>
      `<span class="${free ? 'free' : ''}">${name}<small>${date} · ${free ? 'Free' : 'Ticket'}</small></span>`).join('')}</div>`
  }
  price.onclick = () => { freeOnly = !freeOnly; render() }
  day.onclick = () => { saturday = !saturday; render() }
  clear.onclick = () => { freeOnly = saturday = false; render() }
  render()
}

const demos: Record<string, { ask:string; options?:string[]; result:(i:number) => string }> = {
  teamwork: {
    ask:'Choose a timetable problem',
    result:i => `<b>${i ? 'A long title wraps' : 'Two shows start at 8 pm'}</b>
      <div class="split"><span>${i ? 'Read both lines' : 'Read both stages'}</span><span>${i ? 'Test a missing name' : 'Check for lost shows'}</span></div>
      Two agents review the same version independently. Neither wrote it.`,
  },
  models: {
    ask:'Compare effort and review',
    result:i => `<b>Implementation · ${['Low', 'Medium', 'High'][i]} effort</b>
      <div class="levels" aria-hidden="true">${[0,1,2].map(n=>`<i class="${n<=i?'lit':''}"></i>`).join('')}</div>
      ${['A different agent checks the one-word diff.', 'One independent reviewer tests the tie rule at high effort.', 'Three reviewers check permissions independently, one at high effort and two at extra high.'][i]}`,
  },
  reviews: {
    ask:'Classify the finding',
    result:i => `<b>${i ? 'Suggestion recorded' : 'Repair required'}</b>
      <div class="chain"><span>Round 1</span>→${i ? '<span>Finish</span>' : '<span>Repair</span>→<span>Round 2</span>'}</div>
      ${i ? 'The ticket selector works. Save the spacing idea for later.' : 'The selector needs keyboard access. The original reviewer checks the fix.'}`,
  },
  approvals: {
    ask:'Try an owner response',
    result:i => `<b>${i === 0 ? 'Publication allowed once' : 'Keep the draft private'}</b>
      <div class="chain"><span>Draft 3</span><i class="gate ${i ? '' : 'open'}" aria-hidden="true"></i><span>${i ? 'On hold' : 'News page'}</span></div>
      ${['Only the approved notice may go out before the deadline.', 'Done confirms reading. The owner still needs to approve publication.', 'The start deadline has passed. Ask for a new decision.'][i]}`,
  },
  memory: {
    ask:'Find the right record',
    options:['Decision', 'Open task', 'Test result'],
    result:i => `<b>${['Project note', 'Queue entry', 'Test evidence'][i]}</b>
      <p>${guides.find(g=>g.id === 'memory')!.scenarios[0].steps[i+1].output}</p>`,
  },
  parallel: {
    ask:'Change the available memory',
    result:i => `<b>${i ? 'Check on retry' : 'Two jobs at once'}</b>
      <div class="lanes ${i ? 'serial' : ''}"><span>Build</span><span>Browser</span></div>
      ${i ? 'The browser check waits, times out and runs after the build.' : 'The browser check can start while the map builds.'}`,
  },
}

export function mountLab(g: number, s: number, onSelect: (index:number)=>void) {
  const guide = guides[g]
  const lab = document.getElementById('lab')!
  if (guide.id === 'journey') return mountSchedule(lab)
  const demo = demos[guide.id]
  const options = demo.options || guide.scenarios.map(item => item.name)
  const start = demo.options ? 0 : s
  const keepFocus = lab.contains(document.activeElement)
  lab.innerHTML = `<div><div class="eyebrow">Try it here</div><h3>${demo.ask}</h3>
    <div role="group" aria-label="${demo.ask}">${options.map((name,i) =>
      `<button aria-pressed="${i===start}">${name}</button>`).join('')}</div></div>
    <div class="outcome" aria-live="polite" aria-atomic="true">${demo.result(start)}</div>`
  const buttons = lab.querySelectorAll('button')
  if (keepFocus) buttons[start].focus({preventScroll:true})
  buttons.forEach((button,i) => {
    button.onclick = () => {
      if (!demo.options) return onSelect(i)
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
      lab.querySelector('.outcome')!.innerHTML = demo.result(i)
    }
  })
}
