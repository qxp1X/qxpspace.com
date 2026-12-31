import { guides } from './maps'

const shows = [
  ['Blue tent', 'Fri', true], ['Spin cycle', 'Fri', false], ['Wild rain', 'Fri', false],
  ['Side B', 'Sat', true], ['Drum loop', 'Sat', false], ['Nowhere', 'Sat', false],
] as const

const demos: Record<string, { ask:string; options?:string[]; result:(i:number) => string }> = {
  journey: {
    ask:'Test the schedule filter',
    options:['All shows', 'Free shows', 'Free on Saturday'],
    result(i) {
      const match = shows.filter(([, day, free]) => i === 0 || (free && (i === 1 || day === 'Sat')))
      return `<b>${match.length} of 6 shows</b><div class="tickets">${match.map(([name,day,free]) =>
        `<span>${name}<small>${day} · ${free ? 'Free' : 'Ticket'}</small></span>`).join('')}</div>`
    },
  },
  teamwork: {
    ask:'Choose the designer',
    result:i => `<b>${i ? 'Astra in Codex' : 'Claude Opus'} hands off one version</b>
      <div class="split"><span>Opus<br>Code &amp; tests</span><span>Astra<br>Mobile layout</span></div>
      Two fresh reviewers work in parallel.`,
  },
  models: {
    ask:'Assign a task',
    result:i => `<b>${['Claude Opus · Low', 'Codex with Astra · Medium', 'Claude Opus · High'][i]}</b>
      <div class="levels" aria-hidden="true">${[0,1,2].map(n=>`<i class="${n<=i?'lit':''}"></i>`).join('')}</div>
      ${['No separate reviewer for a typo.', 'One reviewer · Opus high', 'Three reviewers · Fable high, Opus xhigh and Astra xhigh'][i]}`,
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
  const demo = demos[guide.id]
  const options = demo.options || guide.scenarios.map(item => item.name)
  const lab = document.getElementById('lab')!
  const start = demo.options ? 0 : s
  const keepFocus = lab.contains(document.activeElement)
  lab.innerHTML = `<div><div class="eyebrow">Fictional test</div><h3>${demo.ask}</h3>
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
