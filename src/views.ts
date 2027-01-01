import { guides, modelRoles } from './maps'
import { sticker } from './vinyl'

const repository = 'https://github.com/qxp1X/qxp-agent-setup'
const dispatcher = 'https://github.com/qxp1X/mr-robot'
const prompts = {
  global: `Read ${repository} and follow docs/install.md. Use Global for all projects on this profile. Keep project files untouched. Install Codex and Claude Code instructions, policy, routing, three Claude roles and the license. Show the plan, active paths and conflicts first. Back up affected files privately. Ask me before overwriting or appending to any existing file. Preserve stricter rules. Leave hooks and integrations unchanged. Verify the setup and give me an undo list.`,
  project: `Read ${repository} and follow docs/install.md. Choose “This project” for the open repository only. Keep user settings untouched. Install Codex and Claude Code instructions, policy, routing, three Claude roles and the license. Show the plan, active paths and conflicts first. Back up affected files privately. Ask me before overwriting or appending to any existing file. Preserve stricter rules. Leave hooks and integrations unchanged. Verify the setup and give me an undo list.`,
}

function githubLink(label = 'GitHub', button = false, href = repository) {
  return `<a${button ? ' class="vinyl"' : ''} href="${href}" target="_blank" rel="noopener" aria-label="${label} (opens in a new tab)">${label}${symbols('external')}</a>`
}

export const number = (i: number) => String(i + 1).padStart(2, '0')

export function symbols(name: string) {
  const shapes: Record<string, string> = {
    play: '<path d="M6 4L20 12 6 20Z" fill="currentColor"/>',
    pause: '<path d="M8 5v14m8-14v14" stroke-width="5"/>',
    next: '<path d="M5 12h14M13 5l7 7-7 7"/>',
    prev: '<path d="M19 12H5M11 5l-7 7 7 7"/>',
    replay: '<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>',
    book: '<path d="M3 5q4-2 9 1 5-3 9-1v14q-4-2-9 1-5-3-9-1ZM12 6v14"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
    moon: '<path d="M10 3a9 9 0 1 0 11 11A9 9 0 0 1 10 3Z"/>',
    external: '<path d="M14 4h6v6M20 4 9 15M10 5H4v15h15v-6"/>',
    copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H4v13h1"/>',
  }
  return `<svg class="icon ${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name]}</svg>`
}

const header = `<a href="#main" class="skip">Skip to content</a>
<header><div class="wrap mast"><a class="brand" href="/" aria-label="QXP1 home"><img alt="" width="42" height="42" src="/orbit.svg"/>qxp<span>1</span></a>
<nav aria-label="Main"><a href="/#explore">Explore</a><a href="/#dispatcher">Demo</a><a href="/#setup"><span>Agent&nbsp;</span>Setup</a><a href="/#status"><span>QXP&nbsp;</span>Status</a>${githubLink()}</nav>
<button id="theme" hidden aria-label="Switch light and dark themes">${symbols('sun')}${symbols('moon')}</button></div></header>`
const footer = `<footer class="wrap"><b>QXP1</b><a href="/#dispatcher">Demo</a><a href="/portfolio/">Portfolio</a><a href="/guide/">Text guide</a><a href="/privacy/">Privacy</a>${githubLink()}</footer>`

export function mapNav(current: number) {
  return guides.map(({name}, i) =>
    `<button data-map="${i}" aria-pressed="${current === i}"><small aria-hidden="true">${number(i)}</small>${name}</button>`
  ).join('')
}

export function scenarios(g: number, current: number) {
  return guides[g].scenarios.map(({name}, i) =>
    `<button data-case="${i}" aria-pressed="${i === current}">${name}</button>`
  ).join('')
}

export function stations(g: number, s: number, current: number) {
  return guides[g].scenarios[s].steps.map(({label, pending}, i) => {
    const short = label === 'Implementation' ? 'Build' : label === 'Independent review' ? 'Review' : label
    return `<button class="station" data-step="${i}" ${pending ? 'data-pending' : ''} aria-label="Step ${i+1}, ${short}" ${short !== label ? `aria-description="${label}"` : ''} ${current === i ? 'aria-current="step"' : ''}>
      <span class="art">${sticker(label)}</span><span class="caption"><small>${number(i)}</small>${short}</span>
    </button>`
  }).join('')
}

function explore() {
  const first = guides[0]
  const step = first.scenarios[0].steps[0]
  return `<div id="explore" class="hero">
    <div><p class="eyebrow"><span class="signal">✳</span> T3 Code · WSL</p>
    <h1>Claude <span class="plus">+</span> Codex</h1>
    <p>Mr Robot assigns roles by task in T3 Code. <a id="try-filter" href="/guide/#journey-1">Try the filter</a> or <a href="#brief">use my brief</a> to follow the work from request to review.</p></div>
    <img alt="" width="458" height="222" src="/courier.svg" fetchpriority="high"/>
  </div>
  <noscript><p>Read the seven maps and every example in the <a href="/guide/">text guide</a>.</p></noscript>
  <section class="atlas" aria-label="Interactive workflow maps">
    <div class="maps" role="group" aria-label="Choose a map">${mapNav(0)}</div>
    <div class="compact"><label for="picker">Map</label><select id="picker">${guides.map((guide,i)=>`<option value="${i}">${number(i)} · ${guide.name}</option>`).join('')}</select></div>
    <div class="board">
      <div class="board-head">
        <h2 id="map-title">${first.title}</h2>
        <a id="text" href="/guide/#journey-1">${symbols('book')}Text view</a>
      </div>
      <p id="about">${first.description}</p>
      <div class="cases"><span class="eyebrow">Sample task</span><div role="group" aria-label="Choose an example" id="cases">${scenarios(0,0)}</div></div>
      <div class="scene">
        <div class="track" aria-hidden="true">
          <svg viewBox="0 0 1000 100" preserveAspectRatio="none" fill="none">
            <defs><path id="route" d="M0 50Q125 -22 250 50T500 50T750 50T1000 50" pathLength="100"/></defs>
            <use href="#route" class="link-line" />
            <use href="#route" class="covered" />
          </svg>
          <span id="packet"></span>
        </div>
        <div id="stations" role="group" aria-label="Choose a step">${stations(0,0,0)}</div>
      </div>
      <div class="controls">
        <button id="play" class="vinyl">${symbols('play')}<span>Play<span class="flow-word"> flow</span></span></button>
        <button id="prev" aria-label="Previous step" aria-disabled="true">${symbols('prev')}</button>
        <label class="sr" for="seek">Select step</label><input id="seek" type="range" min="1" max="5" value="1" />
        <button id="next" aria-label="Next step">${symbols('next')}</button>
        <span class="count"><b id="index">01</b> / 05</span>
      </div>
      <div id="event" aria-live="polite" aria-atomic="true">
        <div><span class="eyebrow" id="kind">01 · ${step.label}</span><h3 id="title">${step.title}</h3>
        <p id="body">${step.body}</p></div>
        <div class="result"><span class="eyebrow">Step output</span><p id="output">${step.output}</p></div>
      </div>
    </div>
    <div id="lab"></div>
  </section>
  ${walkthrough()}
  <section id="setup" class="feature">
    <div><p class="eyebrow">03 · Installable kit · MIT</p><h2>Share the rules</h2>
      <p>I use qxp-agent-setup to give Claude Code and Codex the same instructions, policy and routing rules. It includes three Claude roles. You supply the clients and provider access.</p>
      <p class="note">Grok Bot is optional. The kit leaves hooks and services unchanged. Start a fresh session and ask which rules loaded and what the worker can edit.</p>
      ${githubLink('View setup on GitHub', true)}
    </div>
    <div class="sample">
      <h3>Install with your AI agent</h3>
      <p>Global covers all projects on this profile. For This project, open the target repository first. Paste one prompt into Claude Code or Codex.</p>
      <fieldset id="scope">
        <legend class="sr">Installation scope</legend>
        <label><input class="sr" type="radio" name="scope" value="global" checked><span>Global</span></label>
        <label><input class="sr" type="radio" name="scope" value="project"><span>This project</span></label>
      </fieldset>
      <div class="prompts">
        <code id="prompt" tabindex="-1">${prompts.global}</code>
        <code id="project-prompt" tabindex="-1">${prompts.project}</code>
      </div>
      <button id="copy" class="vinyl">${symbols('copy')}Copy prompt for your AI agent</button>
      <p id="copy-status" role="status" aria-atomic="true"></p>
    </div>
  </section>
  <section id="status" class="feature">
    <div><p class="eyebrow">Private service · Sample data</p><h2>QXP Status</h2>
      <p>My status app and web dashboard show each task, its workers and the next dependency. Open a row to see why the festival filter is still on staging.</p>
      <p class="note">These rows are examples. Nothing here contacts a worker or grants permission.</p>
      <a class="vinyl mint" id="try-decision" href="/guide/#approvals-2">Try a decision ${symbols('next')}</a>
    </div>
    <div class="monitor"><div><b>Festival schedule</b><span>Demo · Fictional data</span></div>
      <details open><summary>Release filter <em>Waiting</em></summary>Staging passed. The owner still needs to approve this revision for production.</details>
      <details><summary>Saturday reset <em>In review · 3/5</em></summary>The fix has a regression test. The next staging check waits for independent review.</details>
      <details><summary>Filter check <em>Complete · 5/5</em></summary>Blue tent and Side B appear on staging. Clearing the filter restores all six shows.</details>
    </div>
  </section>
  ${operations()}`
}

function example(id: string, label: string, text: string) {
  return `<code tabindex="-1" id="${id}">${text}</code>
    <div class="copy-line"><button class="vinyl mint" id="copy-${id}">${symbols('copy')}${label}</button>
    <span role="status" id="${id}-status" aria-atomic="true"></span></div>`
}

function walkthrough() {
  return `<section class="feature" id="brief">
    <div><p class="eyebrow">01 · T3 Code in WSL</p><h2>Start with a brief</h2>
      <p>I keep one T3 thread free for decisions. Mr Robot puts the goal, the files a worker can change and a test in the brief. For this job, two titles tell me more than a green check.</p>
      <p class="note">Adapt this example to your own schedule. Start with a separate working copy.</p>
    </div>
    <div class="sample ticket">
      <h3>Free shows <span>Worker brief</span></h3>
      ${example('brief-text','Copy brief','Add a Free shows filter. Edit only the schedule and its tests. Use six sample shows, three per day. Only Blue tent on Friday and Side B on Saturday cost zero. Exclude unknown prices. Test on mobile and desktop. Expect two free shows, one on Saturday, then three when clearing price and six when clearing both filters. Return the diff and test results for independent review. Stop before commit or deployment.')}
    </div>
  </section>
  <section id="dispatcher" class="feature">
    <div><p class="eyebrow">02 · Offline reference · MIT</p><h2>Mr Robot dispatcher</h2>
      <p>Try the same handoff with a sample search task. The reference uses a temporary SQLite record to link a worker, a reviewer and a staging check to one revision.</p>
      ${githubLink('View dispatcher on GitHub',true,dispatcher)}
    </div>
    <div class="sample terminal">
      <h3><span aria-hidden="true">&gt;_</span> Run the demo in WSL</h3>
      <p>Open the root of a trusted copy of <strong>mr-robot</strong>. Use Bash, GNU core utilities and Python 3.10+ with SQLite.</p>
      ${example('command','Copy command','bash scripts/demo.sh')}
      <p>Look for the final state <strong>pending</strong>. A simulated reply arrived, but approval is still open. The demo runs offline with sample evidence and deploys nothing.</p>
    </div>
  </section>`
}

function operations() {
  return `<section class="notes" id="daily">
    <p class="eyebrow">Daily practice · My own tools and services</p>
    <h2>What happens between steps?</h2>
    <details open><summary>Who builds and who checks?</summary>
      <p>Roles depend on the task. ${modelRoles} I run Astra on the standard tier, never fast.</p>
      <p>A different agent always reviews the work with fresh context. The reviewer can use the same model as the author.</p>
      <p>When several agents review a change, they check the same revision in parallel. I send blockers back together and record minor suggestions for later. I stop after at most three rounds. Unresolved blockers hold up the release.</p>
    </details>
    <details id="relay"><summary>How do I follow a task away from my desk?</summary>
      <p>My t3-notify watcher sends a webhook when a T3 turn ends, fails or needs input. A turn can finish while background work continues. I check the linked task and its evidence before moving on.</p>
      <p>Grok Bot can draft a brief and follow up through a T3 relay. My private adapter translates <code>FOR RELAY</code> to the service’s outgoing request label and maps its incoming reply label to <code>OWNER REPLIED</code>. I keep that mapping out of the repository and logs.</p>
      <p>The labels only route messages. I check who replied and what they approved. Text, notifications and Done taps never grant approval automatically.</p>
    </details>
    <details><summary>What has to pass before production?</summary>
      <p>I link each worker to a task and step. If a browser check depends on a build, the build result must be verified before I resume the check. I record the revision, commands and results together.</p>
      <p>I test the reviewed revision on staging with Playwright, prepare a rollback and get explicit approval for that release. I deploy with Coolify. After deployment I compare the live revision and check the same user path again.</p>
    </details>
    <details><summary>How do I keep WSL jobs running?</summary>
      <p>Before a build I check free space in Linux and on the Windows drive. My local scheduler, <code>tezka</code>, queues heavy work by memory, load and disk budget. A check that never ran stays unverified.</p>
      <p>I remove only my disposable build outputs once work is finished. I track growth with disk-watch. I limit log size and the number of rotated files. Free space inside WSL may still occupy Windows storage. I schedule WSL disk compaction separately, with a verified backup and an idle, shut-down WSL environment.</p>
    </details>
  </section>`
}

function guideText() {
  return `<p class="eyebrow">Explore · Text guide</p><h1>Claude + Codex</h1>
    <p>I run Mr Robot in T3 Code on WSL. These maps use fictional festival data to show my workflow. I can brief the dispatcher directly or through an optional Grok Bot relay.</p>
    <p><a href="/#brief">Copy the filter brief</a> · <a href="/#dispatcher">Run the offline demo</a> · <a href="/#setup">Install the rules</a></p>
    <ul>${guides.map(g=>`<li><a href="#${g.id}">${g.name}</a></li>`).join('')}</ul>
    ${guides.map(g=>`<section id="${g.id}"><h2>${g.title}</h2><p>${g.description}</p>
      ${g.scenarios.map((scenario,i)=>`<article id="${g.id}-${i+1}"><h3>${scenario.name}</h3>
        <a href="/#${g.id}-${i+1}">Interactive map ↗</a>
        <ol>${scenario.steps.map(s=>`<li><strong>${s.label} · ${s.title}</strong><p>${s.body}</p><p><b>Output</b> · ${s.output}</p></li>`).join('')}</ol></article>`).join('')}
    </section>`).join('')}
    ${operations()}`
}

export function renderPage(html: string) {
  return html.replace('<!--header-->',header).replace('<!--footer-->',footer)
    .replace('<!--atlas-->',explore).replace('<!--guide-->',guideText)
}
