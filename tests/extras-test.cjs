const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,ignoreDefaultArgs:['--hide-scrollbars']})
 try{
  const p=await b.newPage({offline:true,colorScheme:'dark',viewport:{width:1370,height:880}})
  const url=pathToFileURL(path.resolve('dist/Selah.html')).href
  p.setDefaultTimeout(3200)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
  const click=name=>p.getByRole('dialog').getByRole('button',{name,exact:true}).click()
  const save=async()=>{await click('Save changes');await p.waitForSelector('.sp-root',{state:'detached'})}
  const search=async q=>{await p.keyboard.press('Control+k');await p.fill('.sl-query',q);await p.press('.sl-query','Enter')}
  const exportFile=async()=>{
    await click('Files')
    const pending=p.waitForEvent('download')
    await click('Export preferences')
    return JSON.parse(fs.readFileSync(await (await pending).path(),'utf8')).preferences
  }
  const shot=(s,name)=>p.locator(s).screenshot({path:name+'.png',animations:'disabled'})
  const fits=async note=>{
    const over=await p.evaluate(()=>[...document.querySelectorAll('html,dialog[open],.sp-stage,.sp-tabs,.sp-form,.sp-root,.lg-example,.sp-confirm,.st-art,.sw-values,.sd-card')].filter(x=>x.clientWidth&&x.scrollWidth>x.clientWidth+1).map(x=>x.className+' '+x.scrollWidth+'/'+x.clientWidth))
    assert.deepEqual(over,[],note+' overflow '+over)
  }
  await p.goto(url+'#tour')
  await p.waitForSelector('.st-tour')
  await p.evaluate(()=>document.fonts.ready)
  await shot('dialog','dist/Tour')
  await click('Next')
  await p.keyboard.press('ArrowRight')
  assert.match(await p.textContent('.st-status'),/3 of 5/)
  await click('Previous step')
  await click('Skip tour')
  await search('walkthrough')
  await p.setViewportSize({width:320,height:650})
  for(let i=1;i<=5;i++){
    assert.match(await p.textContent('.st-status'),new RegExp(i+' of 5'))
    await fits('tour')
    if(i<5)await click('Next')
  }
  await click('Open personalization')
  await click('Apply Evergreen preset')
  await p.setViewportSize({width:1360,height:875})
  assert.equal(await p.getAttribute('html','data-login-scene'),'grove')
  await click('Login')
  await click('Mobile preview')
  await click('Enlarge login preview')
  await shot('dialog','tools/PhoneSample')
  await p.keyboard.press('Escape')
  await p.waitForSelector('.sp-login:not(.sp-enlarged)')
  await click('Desktop preview')
  await p.fill('[aria-label="Login display name"]','Test name')
  await p.keyboard.press('Escape')
  await click('Keep editing')
  assert.equal(await p.inputValue('[aria-label="Login display name"]'),'Test name')
  await click('Close')
  await click('Discard changes')
  await p.waitForSelector('.sp-root',{state:'detached'})
  await search('login')
  assert.equal(await p.inputValue('[aria-label="Login display name"]'),'')
  for(const [width,height] of [[320,650],[375,812],[480,320],[630,380],[740,360],[844,390],[1024,500],[1200,850]]){
    await p.setViewportSize({width,height})
    await click('Mobile preview')
    await fits('mobile '+width)
    await click('Desktop preview')
    await fits('desktop '+width)
    if(width===844)await shot('dialog','tools/ShortLogin')
    await click('Enlarge login preview')
    await click('Mobile preview')
    await fits('enlarged '+width)
    await click('Back to editor')
  }
  await click('Image')
  await p.setInputFiles('[aria-label="Upload login image file"]','assets/dashboard.png')
  await p.waitForSelector('[title="Replace login image"]')
  await p.fill('[aria-label="Horizontal image position"]','82')
  await p.fill('[aria-label="Vertical image position"]','16')
  assert.equal(await p.evaluate(()=>document.documentElement.style.getPropertyValue('--lg-position')),'82% 16%')
  await click('Dawn')
  await click('Brand')
  await p.setInputFiles('[aria-label="Upload background file"]','assets/dashboard.png')
  await p.waitForSelector('[title="Replace background"]')
  await p.fill('[aria-label="Vertical image position"]','31')
  await click('Plain')
  let d=await exportFile()
  assert.equal(d.loginWall,'')
  assert.equal(d.wall,'')
  await click('Login');await click('Image');await click('Minimal')
  d=await exportFile()
  assert.equal(d.loginWall,'')
  assert.equal(d.loginScene,'auto')
  await click('Login');await click('Split')
  await click('Brand');await click('Image')
  d=await exportFile()
  assert(d.loginWall&&d.wall)
  assert.equal(d.wallY,31)
  assert.equal(d.loginX,82)
  await click('Brand');await click('Reset brand')
  await click('Login');await click('Reset login screen')
  await click('Style')
  for(const scheme of ['Dark','Light']){
   await click(scheme)
   for(const hex of ['#000000','#ffff00','#ffffff','#00ff00','#005599','#ff00ef']){
    await p.fill('[aria-label="Custom accent color"]',hex)
    const contrast=await p.evaluate(()=>{
      const lum=css=>{
        const a=css.match(/[\d.]+/g).slice(0,3).map(v=>+v/(css.startsWith('color(')?1:255))
          .map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
        return a[0]*.2126+a[1]*.7152+a[2]*.0722+.05
      }
      return ['.sp-save','.sp-tabs [aria-pressed=true]','.sp-foot .sp-action','#indicators [data-indicator]'].map(s=>{
        const style=getComputedStyle(document.querySelector(s))
        const x=lum(style.backgroundColor)/lum(style.color)
        return Math.max(x,1/x)
      })
    })
    assert(Math.min(...contrast)>=4.5,scheme+' '+hex+' '+contrast)
   }
  }
  await click('Reset style')
  await click('Layout')
  await click('Reset layout')
  await save()
  await search('widgets')
  assert(await p.locator('.sp-optional input').first().evaluate(n=>n.getBoundingClientRect().top<n.closest('.sp-form').getBoundingClientRect().bottom))
  for(const name of ['WAN totals','Wi-Fi signal','DHCP leases'])await p.check('[title="Show '+name+'"]')
  await save()
  await p.waitForSelector('[data-card="signals"] .sd-row')
  await p.waitForSelector('[data-card="leases"] .sd-row')
  assert.match(await p.innerText('[data-card="totals"]'),/GB|MB/)
  assert.match(await p.innerText('.sw-labels'),/% received[\s\S]*% sent/)
  const db=await p.locator('[data-card="signals"] .sd-grow .sd-muted').allTextContents()
  const values=db.map(s=>Number(s.match(/(-?\d+) dBm/)[1]))
  assert.deepEqual(values,values.slice().sort((a,b)=>a-b))
  await shot('[data-card="signals"]','tools/Signals')
  await shot('[data-card="totals"]','tools/Totals')
  for(const width of [320,390,860,1160,1440]){
    await p.setViewportSize({width,height:830});await fits('widgets '+width)
  }
  await p.reload()
  await p.waitForSelector('[data-card="totals"]')
  await search('layout')
  await click('Reset layout');await save()
  assert.equal(await p.locator('[data-card="totals"]').count(),0)
  const old=await p.evaluate(()=>{
    const key='selah.v1.preferences',v=JSON.parse(localStorage.getItem(key))
    v.design.name='Earlier design';v.design.order=v.design.order.slice(0,6);v.design.hidden=['radios']
    for(const name of ['loginX','loginY','wallX','wallY'])delete v.design[name]
    localStorage.setItem(key,JSON.stringify(v));return v.design
  })
  await p.reload();await p.waitForSelector('.sd-hero')
  assert.equal(await p.innerText('.sl-brand b'),old.name)
  assert.equal(await p.locator('.sd [data-card]').count(),5)
  assert.deepEqual(errors,[])
  console.log('Tour, drafts, preview modes, presets, image privacy, contrast, widgets, resets and older designs passed.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
