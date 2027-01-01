import { guides } from './maps'
import { sticker } from './vinyl'

const repository = 'https://github.com/qxp1X/qxp-agent-setup'
const prompts = {
  global: `Read the README at ${repository}. Show me your plan, then install it for all projects in my Codex and Claude Code user settings. Back up existing files and ask before overwriting anything.`,
  project: `Read the README at ${repository}. Show me your plan, then install it only in this project. Back up existing files and ask before overwriting anything.`,
}

function githubLink(label = 'GitHub', button = false) {
  return `<a${button ? ' class="vinyl"' : ''} href="${repository}" target="_blank" rel="noopener" aria-label="${label} (opens in a new tab)">${label}${symbols('external')}</a>`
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
    mail: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M3 7l9 6 9-6"/>',
  }
  return `<svg class="icon ${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name]}</svg>`
}

const header = `<a href="#main" class="skip">Skip to content</a>
<header><div class="wrap mast"><a class="brand" href="/" aria-label="QXP1 home"><img alt="" width="42" height="42" src="/orbit.svg"/>qxp<span>1</span></a>
<nav aria-label="Main"><a href="/#explore">Explore</a><a href="/#setup"><span>Open&nbsp;</span>Setup</a><a href="/#status"><span>QXP&nbsp;</span>Status</a>${githubLink()}</nav>
<button id="theme" hidden aria-label="Switch light and dark themes">${symbols('sun')}${symbols('moon')}</button></div></header>`
const footer = `<footer class="wrap"><b>QXP1</b><a href="/portfolio/">Portfolio</a><a href="/guide/">Text guide</a><a href="/privacy/">Privacy</a>${githubLink()}</footer>`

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
  return guides[g].scenarios[s].steps.map(({label, pending}, i) =>
    `<button class="station" data-step="${i}" ${pending ? 'data-pending' : ''} aria-label="Step ${i+1}, ${label}" ${current === i ? 'aria-current="step"' : ''}>
      <span class="art">${sticker(label)}</span><span class="caption"><small>${number(i)}</small>${label}</span>
    </button>`).join('')
}

function explore() {
  const first = guides[0]
  const step = first.scenarios[0].steps[0]
  return `<div id="explore" class="hero">
    <div><p class="eyebrow"><span class="signal">✳</span> Inside the QXP1 workflow</p>
    <h1>Claude <span class="plus">+</span> Codex</h1>
    <p>Tell Grok Bot what you need. It briefs the dispatcher in T3 and keeps you posted as Claude Code and Codex build and review the change.</p></div>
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
      <div class="cases"><span class="eyebrow">Fictional simulation</span><div role="group" aria-label="Choose an example" id="cases">${scenarios(0,0)}</div></div>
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
  <section id="setup" class="feature">
    <div><p class="eyebrow">Open source · MIT</p><h2>Try our setup</h2>
      <p>Give Claude Code and Codex the same project rules. The kit includes agent roles, task templates, a T3 walkthrough and optional hooks.</p>
      <p class="note">Grok Bot is optional. The kit works without it and doesn’t install it.</p>
      ${githubLink('View setup on GitHub', true)}
    </div>
    <div class="sample">
      <h3>Install with your AI agent</h3>
      <p>Choose where the rules apply. Paste the prompt into Claude Code or Codex.</p>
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
    <div><p class="eyebrow">Product preview</p><h2>QXP Status</h2>
      <p>See which jobs are running, which are finished and where a decision is holding things up. Open a row to see the next step.</p>
      <a class="vinyl mint" href="mailto:jakub@jakubsladek.cz?subject=QXP%20Status%20request">${symbols('mail')}Request QXP Status</a>
      <p class="note">Opens your email app.</p>
    </div>
    <div class="monitor"><div><b>QXP Status</b><span>Demo · Fictional data</span></div>
      <details open><summary>Festival notice <em>Needs a decision</em></summary>Check the new opening time before publishing.</details>
      <details><summary>Stage map <em>Running · 3/5</em></summary>Two steps left. Check the labels on a phone, then compare both entrances.</details>
      <details><summary>Free shows <em>Complete · 5/5</em></summary>The preview lists two free shows. Clearing the filter restores all six.</details>
    </div>
  </section>`
}

function guideText() {
  return `<p class="eyebrow">Explore · Text guide</p><h1>Claude + Codex</h1>
    <p>In these fictional festival examples, Grok Bot turns your request into a brief for the dispatcher in T3, tracks progress and reports back to you. It can make reversible decisions. You keep the final say on anything irreversible.</p>
    <ul>${guides.map(g=>`<li><a href="#${g.id}">${g.name}</a></li>`).join('')}</ul>
    ${guides.map(g=>`<section id="${g.id}"><h2>${g.title}</h2><p>${g.description}</p>
      ${g.scenarios.map((scenario,i)=>`<article id="${g.id}-${i+1}"><h3>${scenario.name}</h3>
        <a href="/#${g.id}-${i+1}">Interactive map ↗</a>
        <ol>${scenario.steps.map(s=>`<li><strong>${s.label} · ${s.title}</strong><p>${s.body}</p><p><b>Output</b> · ${s.output}</p></li>`).join('')}</ol></article>`).join('')}
    </section>`).join('')}`
}

export function renderPage(html: string) {
  return html.replace('<!--header-->',header).replace('<!--footer-->',footer)
    .replace('<!--atlas-->',explore).replace('<!--guide-->',guideText)
}
