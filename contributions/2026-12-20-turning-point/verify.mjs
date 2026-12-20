// Run from the repository root after installing the browser-tests dependencies.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { secantWindow } from '../../outputs/python-tutor/public/math-figures.mjs'

const require = createRequire(new URL('../../browser-tests/package.json', import.meta.url))
const { chromium } = require('@playwright/test')
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8')
const errors = []
const page = await browser.newPage()
page.on('pageerror', e => errors.push(String(e)))
page.on('request', req => errors.push(req.url()))
page.setDefaultTimeout(8000)
const value = selector => page.locator(selector).inputValue()
const get = selector => page.locator(selector).textContent()
async function drag(selector, dx) {
  const b = await page.locator(selector).first().boundingBox()
  const x = b.x + b.width/2, y = b.y + b.height/2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x+dx, y, { steps: 10 })
  await page.mouse.up()
}

try {
  await page.setViewportSize({width:1320, height:900})
  await page.setContent(html)
  await page.waitForSelector('#sensor')
  assert.equal(await get('#velocity'), '−2.50 m/s')
  await drag('#sensor', 100)
  assert.ok(Number(await value('#width'))>1.1)
  await drag('#car', 110)
  assert.ok(Number(await value('#time'))<.75)
  await page.click('#reset')
  await drag('#graph .grab', 70)
  assert.ok(Number(await value('#width'))<.9)
  await page.click('#reset')
  await page.click('#play')
  await page.waitForFunction(()=>Number(document.querySelector('#time').value)>1)
  await page.click('#play')
  const stopped = await value('#time')
  await page.waitForTimeout(100)
  assert.equal(await value('#time'), stopped)
  await page.click('#shrink')
  await page.waitForFunction(()=>document.querySelector('#width').value==='0.01')
  assert.equal(await get('#velocity'), '0.00 m/s')
  assert.equal(await get('#left'), '−0.01')
  await page.click('#sharp')
  assert.equal(await get('#velocity'), 'Undefined')
  assert.equal(await get('#left'), '−1.00')
  await page.click('#explain')
  assert.match(await get('#reason'), /no single velocity/)
  await page.keyboard.press('Escape')
  assert.equal(await value('#width'), '0.01')

  await page.click('#smooth')
  await page.click('#explain')
  assert.match(await get('#reason'), /4\.0001 m/)
  assert.equal(await get('.steps .before strong'), '−0.01 m/s')
  await page.keyboard.press('Escape')

  // Both predictions use a single clock, even when their positions coincide.
  await page.click('#compare')
  assert.equal(await get('#gap'), '0.00 m')
  await page.locator('#time').fill('2.1')
  assert.equal(await page.locator('#alternate').getAttribute('visibility'), 'hidden')
  await page.click('#probe')
  assert.equal(await value('#width'), '0.01')
  assert.equal(await value('#time'), '2.5')
  assert.equal(await page.locator('#alternate').getAttribute('visibility'), 'visible')
  assert.equal(await get('#roundPos'), '4.25 m')
  assert.equal(await get('#sharpPos'), '4.50 m')
  assert.equal(await get('#gap'), '0.25 m')
  assert.equal(await get('#velocity'), '+1.00 m/s')
  await page.click('#sharp')
  assert.equal(await get('#position'), '4.50 m')
  assert.equal(await get('#velocity'), '+1.00 m/s')
  assert.equal(await get('#gap'), '0.25 m')
  await page.click('#probe')
  assert.equal(await get('#velocity'), 'Undefined')
  for (const time of ['1','2','3']) {
    await page.locator('#time').fill(time)
    assert.equal(await get('#gap'), '0.00 m')
  }
  await page.locator('#time').fill('1.5')
  assert.equal(await get('#gap'), '0.25 m')
  assert.match(await get('#hint'), /−1.00 m\/s/)
  await page.click('#reset')
  assert.ok(await page.locator('#comparison').isHidden())
  assert.equal(await page.locator('#separation').getAttribute('visibility'), 'hidden')

  for (const [id, kind] of [['smooth',2], ['sharp',1]]) {
    await page.click('#'+id)
    for(let n=1;n<=200;n++) {
      const h=n/100, {left,right}=secantWindow(h,kind)
      const output=await page.evaluate(v=>{
        const input=document.querySelector('#width')
        input.value=v
        input.dispatchEvent(new Event('input'))
        return ['left','right'].map(id=>Number(document.getElementById(id).textContent.replace('−','-')))
      },h)
      assert.ok(Math.abs(output[0]-left.slope)<1e-9 && Math.abs(output[1]-right.slope)<1e-9)
    }
  }

  await page.emulateMedia({reducedMotion:'reduce'})
  for (const compare of [false,true]) for (const width of [1280,820,390,320]){
    await page.setViewportSize({width,height:800})
    await page.click('#reset')
    if(compare)await page.click('#compare')
    await page.click('#shrink')
    assert.equal(await value('#width'),'0.01')
    await page.locator('#time').press('ArrowLeft')
    assert.equal(await get('#velocity'),'−0.02 m/s')
    await page.click('#sharp')
    assert.equal(await get('#velocity'),'−1.00 m/s')
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    const clipped=await page.evaluate(()=>[...document.querySelectorAll('svg text')].filter(label=>{
      const box=label.getBoundingClientRect(),svg=label.ownerSVGElement.getBoundingClientRect()
      return box.left<svg.left-1 || box.right>svg.right+1 || box.top<svg.top-1 || box.bottom>svg.bottom+1
    }).map(el=>el.textContent))
    assert.deepEqual(clipped,[],width+'px clipped labels: '+clipped)
  }
  // Supply 120 display ticks per second to the real Play handler. Reduced motion
  // keeps its stepped default until the learner explicitly opts into smooth motion.
  for(const compare of [false,true]) for(const smooth of [false,true]){
    await page.locator('#fluid').setChecked(smooth)
    const samples=await page.evaluate(compare=>{
      const request=window.requestAnimationFrame
      let callback
      window.requestAnimationFrame=fn=>{ callback=fn; return 0 }
      try{
        document.getElementById('reset').click()
        if(compare)document.getElementById('compare').click()
        document.getElementById('play').click()
        const start=performance.now()
        const seen=new Set()
        for(let i=1;i<=120;i++){
          callback(start+i*1000/120)
          seen.add(document.getElementById('car').getAttribute('transform'))
        }
        document.getElementById('play').click()
        return seen.size
      }finally{window.requestAnimationFrame=request}
    },compare)
    if(smooth)assert.equal(samples,120)
    else assert.ok(samples>=4 && samples<=5)
  }
  assert.deepEqual(errors,[])
  console.log('400 slope pairs, cart, sensor, ring, worked fractions, linked comparison, playback, narrowing, keyboard, reduced motion and four widths passed offline.')
} finally {
  await browser.close()
}
