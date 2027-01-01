import { strict as assert } from 'node:assert'
import { mkdir, readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { chromium } from 'playwright-core'

const photos = process.env.QXP_SHOTS
if (photos) await mkdir(photos, { recursive:true })
const server = await preview({ preview:{ host:'localhost', port:43971, strictPort:false } })
const url = server.resolvedUrls.local[0]
const repository = 'https://github.com/qxp1X/qxp-agent-setup'
const prompt = 'Read https://github.com/qxp1X/qxp-agent-setup and follow docs/install.md. Use Global for all projects on this profile. Keep project files untouched. Install Codex and Claude Code instructions, policy, routing, three Claude roles and the license. Show the plan, active paths and conflicts first. Back up affected files privately. Ask me before overwriting or appending to any existing file. Preserve stricter rules. Leave hooks and integrations unchanged. Verify the setup and give me an undo list.'
const projectPrompt = 'Read https://github.com/qxp1X/qxp-agent-setup and follow docs/install.md. Choose “This project” for the open repository only. Keep user settings untouched. Install Codex and Claude Code instructions, policy, routing, three Claude roles and the license. Show the plan, active paths and conflicts first. Back up affected files privately. Ask me before overwriting or appending to any existing file. Preserve stricter rules. Leave hooks and integrations unchanged. Verify the setup and give me an undo list.'
const dispatcher = 'https://github.com/qxp1X/mr-robot'
const failures = []
let browser
const keep = async (target,name,fullPage=false) => {
  if (photos) await target.screenshot({path:join(photos, name+'.png'), fullPage, animations:'disabled'})
}

async function open(width, colorScheme, path = '', extra = {}) {
  const page = await browser.newPage({
    viewport:{width, height:width < 700 ? 844 : 960}, reducedMotion:'reduce', colorScheme, hasTouch:true, ...extra
  })
  page.setDefaultTimeout(6000)
  page.on('console', message => { if (message.type() === 'error') failures.push(message.text()) })
  page.on('pageerror', error => failures.push(error.message))
  page.on('response', r => { if (r.status() >= 400) failures.push('HTTP ' + r.status() + ' ' + r.url()) })
  await page.route('**/*', route => {
    if (route.request().url().startsWith(url)) return route.continue()
    failures.push('Unexpected external request')
    return route.abort()
  })
  const response = await page.goto(url+path)
  assert.equal(response.status(), 200)
  await page.evaluate(() => document.fonts.ready.then(() => true))
  return page
}

async function layout(page, name) {
  const issues = await page.evaluate(() => {
    const bad = []
    if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow')
    for (const img of document.images) if (!img.naturalWidth) bad.push('image')
    for (const el of document.querySelectorAll('button,summary,h1,h2,.caption,.result,header,footer,.sample,.prompts code')) {
      if (el.clientWidth && el.scrollWidth > el.clientWidth + 2) bad.push(el.className || el.id || el.tagName)
    }
    for (const el of document.querySelectorAll('nav a,.mast button')) {
      const {x,right} = el.getBoundingClientRect()
      if (x < 0 || right > innerWidth) bad.push('header overflow')
    }
    for (const el of document.querySelectorAll('.eyebrow, small, .caption, .monitor span')) {
      if (el.getClientRects().length && parseFloat(getComputedStyle(el).fontSize)<12) bad.push('small label')
    }
    return bad
  })
  if (issues.length) failures.push([name, issues])
}

async function accessibility(page,name) {
  await page.addScriptTag({path:createRequire(import.meta.url).resolve('axe-core/axe.min.js')})
  const issues = await page.evaluate(async () => {
    const report = await window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})
    return report.violations.map(v=>[v.id,v.nodes.slice(0,4).map(n=>[n.target,n.failureSummary])])
  })
  if (issues.length) failures.push([name,issues])
}

async function matrix() {
  for (const width of [390,1440,320,360,768]) {
    for (const theme of ['dark','light']) {
      const prefix = width+'-'+theme
      const p = await open(width,theme)
      const $ = sel=>p.locator(sel)
      assert.equal(await $('h1').innerText(),'Claude + Codex')
      assert.equal(await p.evaluate(()=>getComputedStyle(document.documentElement).colorScheme),theme)
      assert.equal(await $('.station').count(),5)
      assert.equal(await $('.station[aria-current="step"]').getAttribute('data-step'),'0')
      assert.match(await $('#about').innerText(),/festival/i)
      assert.equal(await $('.station').first().getAttribute('aria-label'),'Step 1, Brief')
      assert.equal(await $('.station').nth(1).getAttribute('aria-label'),'Step 2, T3')
      assert.match(await $('#body').innerText(),/Mr Robot.*T3 Code.*Grok Bot/)
      assert.equal(await $('#prompt').textContent(),prompt)
      assert.match(await $('#setup').innerText(),/Grok Bot is optional/)
      for (const area of ['header','footer','#setup']) {
        const link = $(area+' a[href="'+repository+'"]')
        assert(await link.isVisible(),area+' GitHub link')
      }
      await keep($('#setup'),prefix+'-global')
      const copyOffset = () => $('#copy').evaluate(el=>el.offsetTop)
      const before = await copyOffset()
      assert(await p.getByRole('radio',{name:'Global'}).isChecked())
      await $('#scope label').last().tap()
      assert(await p.getByRole('radio',{name:'This project'}).isChecked())
      assert.equal(await $('.prompts code:visible').textContent(),projectPrompt)
      assert.equal(await copyOffset(),before)
      await layout(p,prefix+'-project')
      await keep($('#setup'),prefix+'-project')
      await $('#scope label').first().tap()
      assert.equal(await $('#prompt').textContent(),prompt)
      await layout(p,prefix)
      await p.evaluate(()=>scrollTo(0,0))
      await keep(p,prefix+'-first')
      for (const section of ['.board','#lab','#brief','#dispatcher','#status','#daily']) {
        await keep($(section),prefix+'-'+section.slice(1))
      }
      await keep(p,prefix+'-full',true)
      if (photos && [390,1440].includes(width)) {
        for (const [map,step] of [[1,1],[2,4],[3,1]]) {
          await $('#picker').evaluate((el,map)=>{
            el.value = String(map)
            el.dispatchEvent(new Event('change'))
          },map)
          await $('.station').nth(step).tap()
          await keep($('.board'),prefix+'-roles-'+map)
        }
        await $('[data-map="0"]').evaluate(el=>el.click())
        await p.evaluate(()=>scrollTo(0,0))
      }
      await p.evaluate(()=>scrollTo(0,0))
      if ([390,1440].includes(width)) await accessibility(p,prefix)
      await $('#next').tap()
      assert.equal(await $('#index').innerText(),'02')
      assert.match(await $('#body').innerText(),/dispatcher in T3/)
      await $('.station').nth(3).tap()
      assert.equal(await $('#seek').inputValue(),'4')
      await $('#prev').tap()
      assert.equal(await $('#index').innerText(),'03')
      assert.equal(await p.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').length),0)
      await $('#theme').tap()
      assert.notEqual(await p.evaluate(()=>getComputedStyle(document.documentElement).colorScheme),theme)
      if (width <= 720) await $('#picker').selectOption('4')
      else await $('[data-map="4"]').tap()
      await $('[data-case="2"]').tap()
      await $('.station').nth(3).tap()
      assert.match(await $('#output').innerText(),/unchanged/)
      await layout(p,prefix+'-approval')
      const gate = () => $('.gate').evaluate(el=>getComputedStyle(el,'::after').rotate)
      const badge = n => $('.station .art').nth(n).evaluate(el=>getComputedStyle(el,'::after').content)
      await $('.station').last().tap()
      assert.equal(await gate(),'0deg')
      for (const i of [2,3]) assert.equal(await badge(i),'"–"')
      await $('[data-case="0"]').tap()
      assert.equal(await gate(),'-90deg')
      for (const i of [2,3]) assert.equal(await badge(i),'"✓"')
      await $('[data-case="1"]').tap()
      assert.equal(await gate(),'0deg')
      for (const i of [2,3]) assert.equal(await badge(i),'"–"')
      if (width===320 || width===390) {
        await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
        await $('#copy').tap()
        assert.equal(await p.evaluate(()=>window.getSelection().toString()),prompt)
        await layout(p,prefix+'-manual-copy')
        await keep($('#setup'),prefix+'-manual-copy')
      }
      await $('#text').tap()
      await p.waitForURL(url+'guide/#approvals-2',{waitUntil:'load'})
      assert.equal(await p.evaluate(()=>getComputedStyle(document.documentElement).colorScheme),theme==='light'?'dark':'light')
      assert.match(await $('#journey-1').innerText(),/Grok Bot[\s\S]*T3/)
      await layout(p,prefix+'-guide')
      await p.close()
      console.log('Checked',prefix)
    }
  }
}

async function flows() {
  const p = await open(1440,'dark','explore/')
  const $ = sel=>p.locator(sel)
  await p.keyboard.press('Tab')
  assert.equal(await p.evaluate(()=>document.activeElement.className),'skip')
  await p.keyboard.press('Enter')
  await p.keyboard.press('Tab')
  assert.equal(await p.evaluate(()=>document.activeElement.id),'try-filter')
  await p.keyboard.press('Tab')
  assert.equal(await p.evaluate(()=>document.activeElement.hash),'#brief')
  await p.keyboard.press('Tab')
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.map),'0')
  await keep(p,'focus-map')
  await $('.station').first().focus()
  await p.keyboard.press('ArrowRight')
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.step),'1')
  await keep(p,'focus-station')
  await p.keyboard.press('End')
  assert.equal(await $('#index').innerText(),'05')
  await p.keyboard.press('Home')
  await $('#seek').focus()
  await p.keyboard.press('ArrowRight')
  assert.equal(await $('#index').innerText(),'02')
  const transcript = await open(768,'light','guide/',{javaScriptEnabled:false})
  const expected = await transcript.evaluate(()=>Object.fromEntries(Array.from(document.querySelectorAll('article'),
    a=>[a.id, Array.from(a.querySelectorAll('ol li'), el=>el.textContent)])))
  assert.equal(Object.keys(expected).length,15)
  assert.equal(await transcript.locator('article ol li').count(),75)
  const roleNotes = await transcript.locator('#daily details').first().innerText()
  assert.match(roleNotes,/Roles depend on the task.*Astra in Codex handles most implementation, testing and independent reviews/)
  assert.match(roleNotes,/Opus can build or review.*Fable helps with planning and independent reviews/)
  assert.match(roleNotes,/different agent always reviews the work with fresh context.*same model/)
  assert.match(roleNotes,/standard tier, never fast/)
  assert.match(expected['models-1'][4],/Independent review.*different agent/)
  assert.match(expected['models-2'][4],/Independent review.*same model/)
  for (const [id,steps] of Object.entries(expected)) assert(steps.some(step=>step.includes('Grok Bot')),id)
  await layout(transcript,'Text guide without scripts')
  await keep(transcript,'text-guide')
  await transcript.close()
  let steps = 0
  for (let g=0;g<7;g++) {
    await $('[data-map]').nth(g).press('Enter')
    const count = await $('[data-case]').count()
    for (let s=0;s<count;s++) {
      if (count>1) await $('[data-case]').nth(s).press('Space')
      const id = new URL(p.url()).hash.slice(1)
      assert.equal(await $('#text').getAttribute('href'),'/guide/#'+id)
      if (g < 4) {
        const panel = await $('#cases, #stations, #lab').allTextContents()
        assert.doesNotMatch(panel.join(' '),/\b(?:Claude|Codex|Astra|Opus|Fable)\b/)
        assert.match(expected[id].join(' '),/Independent review/)
        if (g < 2) assert.match(expected[id].join(' '),/Implementation/)
        if (id === 'models-1') assert.match(await $('.outcome').innerText(),/different agent checks/)
      }
      for (let n=0;n<5;n++) {
        await $('.station').nth(n).press('Enter')
        const role = expected[id][n].split(' · ')[0]
        if (role === 'Implementation' || role === 'Independent review') {
          const station = $('.station').nth(n)
          assert.equal(await station.getAttribute('aria-description'),role)
          assert.equal(await station.getAttribute('aria-label'),'Step '+(n+1)+', '+(role==='Implementation'?'Build':'Review'))
          assert.equal(await $('#seek').getAttribute('aria-valuetext'),(n+1)+' of 5, '+role)
          assert((await $('#kind').innerText()).toLowerCase().endsWith(role.toLowerCase()))
        }
        const actual = await p.evaluate(()=>['title','body','output'].map(k=>document.getElementById(k).textContent))
        for (const part of actual) assert(expected[id][n].includes(part),id+' / '+n)
        assert.equal(await $('.station[aria-current="step"]').getAttribute('data-step'),String(n))
        steps++
      }
      await layout(p,id)
      if (s===0) await keep($('.board'), 'map-'+id)
    }
    if (g===0) continue // Exercise both independent filters below.
    for (const button of await $('#lab button').all()) {
      await button.tap()
      assert.equal(await $('#lab [aria-pressed=true]').count(),1)
      assert((await $('.outcome').innerText()).length>10)
    }
  }
  assert.equal(steps,75)
  await $('#try-filter').click()
  await p.waitForURL(url+'explore/#lab')
  await $('.tickets').waitFor()
  const checkShows = async expected => {
    const actual = await $('.tickets span').evaluateAll(nodes=>nodes.map(el=>el.firstChild.textContent))
    assert.deepEqual(actual,expected)
  }
  const saturday = ['Side B','Drum loop','Nowhere']
  const all = ['Blue tent','Spin cycle','Wild rain',...saturday]
  await checkShows(all)
  for (const [first,second] of [[0,1],[1,0]]) {
    await $('#lab button').nth(first).tap()
    await checkShows(first===0 ? ['Blue tent','Side B'] : saturday)
    await $('#lab button').nth(second).tap()
    await checkShows(['Side B'])
    await $('#lab button').first().tap()
    await checkShows(saturday)
    await $('#lab button').last().tap()
    await checkShows(all)
  }
  for (const [index, pattern] of [[2,/Three reviewers/],[3,/Finish/],[4,/On hold/],[6,/retry/]]) {
    await $('[data-map]').nth(index).click()
    await $('#lab button').last().click()
    assert.match(await $('.outcome').innerText(),pattern)
    await keep($('#lab'),'decision-'+index)
  }
  await $('#text').click()
  assert.match(p.url(),/guide\/#parallel-2$/)
  await $('#parallel-2 a').click()
  await p.waitForURL(url+'#parallel-2',{waitUntil:'load'})
  assert.equal(await $('#cases [aria-pressed=true]').innerText(),'Low memory')
  await p.reload()
  assert.equal(await $('#cases [aria-pressed=true]').innerText(),'Low memory')
  await $('#status summary').nth(1).tap()
  assert.equal(await $('#status details[open]').count(),2)
  assert.equal(await $('#status a').getAttribute('href'),'#approvals-2')
  await $('#status a').click()
  await p.waitForURL(url+'#approvals-2')
  await p.getByRole('button',{name:'Marked done',pressed:true}).first().waitFor()
  assert.match(await $('.outcome').innerText(),/On hold/)
  assert.match(await $('#status .monitor').innerText(), /fictional data/i)
  await keep($('#status'),'status-detail')
  const zip = await p.request.get(url+'explore/qxp-agent-workflow-pack.zip')
  assert.equal(zip.status(),200)
  assert.deepEqual(await zip.body(),await readFile('site/explore/qxp-agent-workflow-pack.zip'))
  await p.context().grantPermissions(['clipboard-write','clipboard-read'])
  assert.equal(await $('#command').textContent(),'bash scripts/demo.sh')
  assert.match(await $('#brief-text').textContent(),/Blue tent.*Side B.*independent review/)
  for (const id of ['command','brief-text']) {
    await $('#copy-'+id).tap()
    await $('#'+id+'-status').filter({hasText:'Copied'}).waitFor()
    assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),await $('#'+id).textContent())
  }
  const copy = p.getByRole('button',{name:'Copy prompt for your AI agent',exact:true})
  const status = $('#setup [role="status"]')
  await copy.focus()
  await p.keyboard.press('Enter')
  await status.filter({hasText:'Copied'}).waitFor()
  assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),prompt)
  assert.equal(await status.innerText(),'Copied')
  await keep($('#setup'),'clipboard-copied')
  const global = p.getByRole('radio',{name:'Global'})
  const project = p.getByRole('radio',{name:'This project'})
  await p.keyboard.press('Shift+Tab')
  assert(await global.evaluate(el=>el===document.activeElement))
  await p.keyboard.press('ArrowRight')
  assert(await project.isChecked())
  assert.equal(await status.innerText(),'')
  assert.equal(await $('.prompts code:visible').textContent(),projectPrompt)
  await p.keyboard.press('Tab')
  assert(await copy.evaluate(el=>el===document.activeElement))
  await p.keyboard.press('Enter')
  await status.filter({hasText:'Copied'}).waitFor()
  assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),projectPrompt)
  await keep($('#setup'),'project-copied')
  await project.focus()
  await p.keyboard.press('ArrowLeft')
  assert(await global.isChecked())
  assert.equal(await status.innerText(),'')
  for (const error of ['denied','unavailable']) {
    await p.evaluate(error=>Object.defineProperty(navigator,'clipboard',{configurable:true,
      value:error==='denied' ? {writeText:async()=>{throw new DOMException('Denied','NotAllowedError')}} : undefined
    }),error)
    for (const id of ['command','brief-text']) {
      await $('#copy-'+id).tap()
      await $('#'+id+'-status').filter({hasText:'Text selected'}).waitFor()
      assert.equal(await p.evaluate(()=>window.getSelection().toString()),await $('#'+id).textContent())
    }
    for (const [index,text] of [prompt,projectPrompt].entries()) {
      await $('#scope label').nth(index).tap()
      await copy.tap()
      assert.match(await status.innerText(),/Text selected/)
      assert.equal(await p.evaluate(()=>window.getSelection().toString()),text)
      await keep($('#setup'),'clipboard-'+error+'-'+index)
    }
  }
  await p.close()
  console.log('Verified 75 steps, transcript, 7 experiments, keyboard, touch, deep links, status, legacy ZIP and clipboard')
}

async function sharing() {
  const png = await readFile('dist/share.png')
  assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1200,630])
  for (const path of ['','explore/','guide/','portfolio/','privacy/']) {
    const p = await open(390,'light',path,{javaScriptEnabled:false})
    const meta = name=>p.locator('meta[property="og:'+name+'"]').getAttribute('content')
    assert.equal(await meta('url'),await p.locator('link[rel=canonical]').getAttribute('href'))
    assert.equal(await meta('title'),await p.title())
    assert.equal(await meta('description'),await p.locator('meta[name=description]').getAttribute('content'))
    assert.equal(await meta('image'),'https://qxp1.com/share.png')
    assert.equal(await meta('image:width'),'1200')
    assert.equal(await meta('image:height'),'630')
    for (const area of ['header','footer']) {
      const link = p.locator(area).getByRole('link',{name:'GitHub'})
      assert.equal(await link.getAttribute('href'),repository)
      assert(await link.isVisible())
    }
    const github = await p.locator('a[href]').evaluateAll(links=>links
      .filter(el=>/(^|\.)github\.com$/i.test(el.hostname))
      .map(el=>[el.href,el.target,el.relList.contains('noopener'),el.getAttribute('aria-label')]))
    const home = !path || path==='explore/'
    if (home || path==='guide/') {
      const relay = p.locator('#relay')
      await relay.locator('summary').tap()
      assert.deepEqual(await relay.locator('code').allTextContents(),['FOR RELAY','OWNER REPLIED'])
      assert.match(await relay.innerText(),/private adapter.*out of the repository and logs/)
      assert.match(await relay.innerText(),/never grant approval automatically/)
      await keep(relay,'relay-'+(path.split('/')[0] || 'home'))
    }
    assert.deepEqual(github.map(([href])=>href),home ? [repository,dispatcher,repository,repository] : [repository,repository])
    assert.equal(await p.locator('a[href^="mailto:"]').count(),0)
    for (const [href,target,noopener,label] of github) {
      assert([repository,dispatcher].includes(href))
      assert.equal(target,'_blank')
      assert(noopener)
      assert.match(label,/GitHub \(opens in a new tab\)$/)
    }
    assert.equal(await p.locator('a[download],a[href*=".zip"]').count(),0)
    if (!path || path==='explore/') {
      assert.equal(await p.locator('#dispatcher strong').first().textContent(),'mr-robot')
      assert.equal(await p.locator('#setup a').getAttribute('href'),repository)
      assert.equal(await p.locator('#prompt').textContent(),prompt)
      assert.equal(await p.locator('#copy').isVisible(),false)
      assert.equal(await p.locator('.prompts code:visible').textContent(),prompt)
      await p.locator('#scope label').last().tap()
      assert.equal(await p.locator('.prompts code:visible').textContent(),projectPrompt)
    }
    await p.close()
  }
  console.log('Verified static share previews on all five pages')
}

async function smallScreen() {
  const p = await open(360,'light')
  await p.addInitScript(()=>Object.defineProperty(window,'sessionStorage',{
    get(){ throw new DOMException('Denied','SecurityError') }
  }))
  await p.reload()
  await p.locator('#theme').tap()
  assert.equal(await p.evaluate(()=>getComputedStyle(document.documentElement).colorScheme),'dark')
  await p.evaluate(()=>document.fonts.ready)
  for (const width of [320,360,390,720,721,768,940,941,1024,1440]) {
    await p.setViewportSize({width,height:960})
    const checks = await p.evaluate(()=>{
      const picker = document.querySelector('#picker')
      const results = []
      for (const option of picker.options) {
        picker.value = option.value
        picker.dispatchEvent(new Event('change'))
        const count = document.querySelectorAll('#cases button').length
        for (let s=0;s<count;s++) {
          document.querySelectorAll('#cases button')[s].click()
          const heights = new Set()
          for (const step of document.querySelectorAll('.station')) {
            step.click()
            heights.add(document.querySelector('#event').offsetHeight)
          }
          results.push([location.hash, heights.size])
        }
      }
      return results
    })
    assert.equal(checks.length,15)
    for (const [hash,count] of checks) assert.equal(count,1,width+' '+hash)
  }
  for (const i of [2,3]) {
    const art = p.locator('.station .art').nth(i)
    assert.equal(await art.evaluate(el=>getComputedStyle(el,'::after').content),'"–"')
  }
  await p.close()
  console.log('Verified mobile, tablet and desktop step heights, waiting badges and blocked session storage')
}

async function motion() {
  const p = await open(390,'dark','',{reducedMotion:'no-preference'})
  const play = p.locator('#play')
  await play.tap()
  await play.tap()
  assert.match(await play.textContent(),/Play flow/)
  await play.tap()
  await p.locator('#status').scrollIntoViewIfNeeded()
  await p.waitForFunction(()=>document.querySelector('#play').textContent.includes('Play flow'))
  await p.locator('.board').scrollIntoViewIfNeeded()
  await p.locator('.station').first().press('Enter')
  await play.tap()
  const top = await p.locator('.scene').evaluate(el=>el.getBoundingClientRect().top)
  assert(top>=0 && await p.locator('#event').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight))
  await p.waitForFunction(()=>document.querySelector('#index').textContent==='02',null,{timeout:2500})
  assert.equal(await p.locator('#event').getAttribute('aria-busy'),'true')
  const size = await p.locator('#packet').evaluate(el=>[el.offsetWidth,el.offsetHeight])
  assert.deepEqual(size,[10,10])
  // Tap the current button centre without waiting for its hover transition to settle.
  const box = await play.boundingBox()
  assert(box)
  await p.touchscreen.tap(box.x+box.width/2,box.y+box.height/2)
  assert.equal(await p.locator('#index').innerText(),'02')
  assert.equal(await p.locator('#event').getAttribute('aria-busy'),null)
  await p.waitForTimeout(1800)
  assert.equal(await p.locator('#index').innerText(),'02')
  await p.locator('.station').last().tap()
  assert.match(await play.textContent(),/Replay/)
  await play.tap()
  assert.equal(await p.locator('#index').innerText(),'01')
  await p.emulateMedia({reducedMotion:'reduce'})
  await p.waitForFunction(()=>document.querySelector('#index').textContent==='02',null,{timeout:2500})
  assert.equal(await p.evaluate(()=>document.getAnimations().length),0)
  await p.locator('[data-case]').last().tap()
  assert.match(await play.textContent(),/Play flow/)
  const paused = await p.locator('#index').innerText()
  await p.waitForTimeout(1800)
  assert.equal(await p.locator('#index').innerText(),paused)
  await p.close()
  console.log('Verified pause, replay, offscreen, scenario and motion preference changes')
}

async function timedFlows(width, reducedMotion) {
  const p = await open(width,'light','',{reducedMotion})
  try {
    const ids = await p.evaluate(()=>Array.from(document.querySelector('#picker').options,o=>o.value))
    let runs = 0
    for (const id of ids) {
      await p.evaluate(id=>{
        const picker = document.querySelector('#picker')
        picker.value = id
        picker.dispatchEvent(new Event('change'))
      },id)
      const cases = await p.locator('[data-case]').count()
      for (let i=0;i<cases;i++) {
        await p.locator('[data-case]').nth(i).evaluate(el=>el.click())
        await p.locator('.scene').evaluate(el=>el.scrollIntoView({block:'start'}))
        await p.locator('.scene.visible').waitFor()
        const trace = await p.evaluate(async()=>{
          const q = s=>document.querySelector(s)
          const full = () => ['#title','#body','#output'].map(id=>q(id).innerText)
          const details = Array.from(document.querySelectorAll('.station'), station=>{
            station.click()
            return full()
          })
          const checkCaption = index=>{
            const caption = q('#title').innerText
            if (!caption.trim() || caption.split(/\s+/).length > 6 ||
                !q('#title').offsetHeight || q('#body').offsetHeight || q('.result').offsetHeight ||
                q('#event').getAttribute('aria-busy') !== 'true') throw Error('Invalid playback caption at '+index)
            return caption
          }
          const checkDetails = index=>{
            if (JSON.stringify(full()) !== JSON.stringify(details[index]) ||
                !q('#body').offsetHeight || !q('#output').offsetHeight || q('#event').hasAttribute('aria-busy'))
              throw Error('Missing details at '+index)
          }
          q('.station').click()
          q('#play').click()
          checkCaption(0)
          q('#play').click()
          checkDetails(0)
          q('#play').click()
          q('#next').click()
          checkDetails(1)
          // Start each sample via Replay, including cases reached at step five.
          q('.station:last-child').click()
          const start = performance.now()
          q('#play').click()
          const steps = []
          let moving = 0
          let animations = 0
          while (performance.now()-start < 10000) {
            await new Promise(requestAnimationFrame)
            const now = performance.now()-start
            const current = Number(q('#index').textContent)
            const at = Number(q('.scene').style.getPropertyValue('--travel'))
            if (steps.at(-1)?.index !== current) {
              steps.push({index:current,time:now,still:0,text:q('#body').textContent})
            }
            if (at === (current-1)*25) steps.at(-1).still = now-steps.at(-1).time
            else moving++
            if (Number(q('.station[aria-current]').dataset.step)+1 !== current ||
                q('#body').textContent !== steps.at(-1).text) throw Error('Step and text out of sync')
            if (q('.board').getAnimations({subtree:true}).length) animations++
            if (q('#play').textContent.includes('Replay')) {
              checkDetails(4)
              break
            }
            const caption = checkCaption(current-1)
            steps.at(-1).caption ??= caption
            if (steps.at(-1).caption !== caption) throw Error('Caption changed during a step')
          }
          return {steps,moving,animations,duration:performance.now()-start,hash:location.hash,
            travel:q('.scene').style.getPropertyValue('--travel'),label:q('#play').textContent}
        })
        const context = JSON.stringify(trace)
        assert.deepEqual(trace.steps.map(s=>s.index),[1,2,3,4,5],context)
        assert.equal(new Set(trace.steps.map(s=>s.text)).size,5,context)
        assert(trace.steps.every(s=>s.caption && s.still>=800),context)
        assert.equal(new Set(trace.steps.map(s=>s.caption)).size,5,context)
        assert.doesNotMatch(trace.steps.map(s=>s.caption).join(' '),/\b(?:Claude|Codex|Astra|Opus|Fable)\b/)
        assert(trace.duration>=5000 && trace.duration<=8000,context)
        assert.equal(trace.travel,'100')
        assert.match(trace.label,/Replay/)
        if (reducedMotion==='reduce') {
          assert.equal(trace.moving,0)
          assert.equal(trace.animations,0)
        } else assert(trace.moving>12,context)
        console.log(width,reducedMotion,trace.hash,Math.round(trace.duration),'ms, still per step',
          trace.steps.map(s=>Math.round(s.still)).join('/'),'ms, frames in transit',trace.moving)
        runs++
      }
    }
    assert.equal(runs,15)
  } finally { await p.close() }
}

try {
  assert.deepEqual((await readdir('dist')).sort(),['assets','courier.svg','explore','guide','index.html','licenses','orbit.svg','portfolio','privacy','robots.txt','share.png','sitemap.xml'])
  assert.deepEqual((await readdir('dist/explore')).sort(),['index.html','qxp-agent-workflow-pack.zip'])
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined})
  await matrix()
  await flows()
  await sharing()
  await smallScreen()
  await motion()
  await Promise.all([timedFlows(1440,'no-preference'),timedFlows(390,'reduce')])
  for (const path of ['portfolio/','privacy/','guide/']) {
    const p = await open(390,'light',path)
    await layout(p,path)
    await accessibility(p,path)
    await p.close()
  }
  assert.deepEqual(failures,[])
  console.log('No console, page, HTTP, asset, overflow or automated accessibility failures')
} finally {
  if (failures.length) console.error(JSON.stringify(failures,null,2))
  await browser?.close()
  await server.close()
}
