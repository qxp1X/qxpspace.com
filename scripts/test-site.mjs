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
    for (const el of document.querySelectorAll('button,summary,h1,h2,.caption,.result')) {
      if (el.clientWidth && el.scrollWidth > el.clientWidth + 2) bad.push(el.className || el.id || el.tagName)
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
      await layout(p,prefix)
      await keep(p,prefix+'-first')
      await keep(p,prefix+'-full',true)
      if ([390,1440].includes(width)) await accessibility(p,prefix)
      await $('#next').tap()
      assert.equal(await $('#index').innerText(),'02')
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
      for (let n=0;n<5;n++) {
        await $('.station').nth(n).press('Enter')
        const actual = await p.evaluate(()=>['title','body','output'].map(k=>document.getElementById(k).textContent))
        for (const part of actual) assert(expected[id][n].includes(part),id+' / '+n)
        assert.equal(await $('.station[aria-current="step"]').getAttribute('data-step'),String(n))
        steps++
      }
      await layout(p,id)
      if (s===0) await keep($('.board'), 'map-'+id)
    }
    for (const button of await $('#lab button').all()) {
      await button.tap()
      assert.equal(await $('#lab [aria-pressed=true]').count(),1)
      assert((await $('.outcome').innerText()).length>10)
    }
  }
  assert.equal(steps,75)
  await $('[data-map]').first().click()
  for (const [i,total] of [6,2,1].entries()) {
    await $('#lab button').nth(i).tap()
    assert.equal(await $('.tickets span').count(),total)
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
  assert.equal(await $('#status a').getAttribute('href'),'mailto:jakub@jakubsladek.cz?subject=QXP%20Status%20request')
  assert.match(await $('#status .monitor').innerText(), /fictional data/i)
  await keep($('#status'),'status-detail')
  const [dl] = await Promise.all([p.waitForEvent('download'),$('#setup a').click()])
  assert.deepEqual(await readFile(await dl.path()),await readFile('site/explore/qxp-agent-workflow-pack.zip'))
  await p.context().grantPermissions(['clipboard-write','clipboard-read'])
  await $('#copy').click()
  await p.waitForFunction(()=>document.querySelector('#copy').textContent==='Copied')
  assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),await $('#command').textContent())
  await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
  await $('#copy').click()
  assert.match(await $('#copy').innerText(),/Select and copy/)
  assert.equal(await p.evaluate(()=>window.getSelection().toString()),await $('#command').textContent())
  await keep($('#setup'),'clipboard-unavailable')
  await p.close()
  console.log('Verified 75 steps, transcript, 7 experiments, keyboard, touch, deep links, status, ZIP and clipboard')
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
  await play.tap()
  await p.waitForFunction(()=>document.querySelector('#index').textContent==='02')
  await play.tap()
  assert.equal(await p.locator('#index').innerText(),'02')
  await p.locator('.station').last().tap()
  assert.match(await play.textContent(),/Replay/)
  await play.tap()
  assert.equal(await p.locator('#index').innerText(),'01')
  await p.emulateMedia({reducedMotion:'reduce'})
  await p.waitForFunction(()=>document.querySelector('#play').textContent.includes('Play flow'))
  await p.close()
  console.log('Verified playback, pause, replay, offscreen and motion preference changes')
}

try {
  assert.deepEqual((await readdir('dist')).sort(),['assets','courier.svg','explore','guide','index.html','licenses','orbit.svg','portfolio','privacy','robots.txt','sitemap.xml'])
  assert.deepEqual((await readdir('dist/explore')).sort(),['index.html','qxp-agent-workflow-pack.zip'])
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined})
  await matrix()
  await flows()
  await motion()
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
