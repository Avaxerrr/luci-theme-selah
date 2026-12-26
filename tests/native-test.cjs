const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,ignoreDefaultArgs:['--hide-scrollbars']})
 try{
  const p=await browser.newPage({offline:true,viewport:{width:390,height:844}})
  p.setDefaultTimeout(3000)
  const errors=[]
  p.on('pageerror',err=>errors.push(err.message))
  await p.goto(pathToFileURL(path.resolve('dist/Selah.html')).href)
  await p.waitForSelector('.sd-hero')
  assert(await p.isHidden('.sample-title'))
  assert(await p.isHidden('.sl-up-content'))
  const banner=p.locator('.sl-upgrade')
  const review=banner.getByRole('link',{name:'Review firmware update'})
  const notes=banner.getByRole('link',{name:'Release notes'})
  assert.equal(await review.getAttribute('href'),'#/admin/system/attendedsysupgrade')
  assert.equal(await notes.getAttribute('href'),'https://openwrt.org/releases/25.12/notes-25.12.7')
  const disclosure=banner.getByRole('button',{name:'View details'})
  await disclosure.press('Enter')
  assert(await p.isVisible('.sl-up-content table'))
  assert.equal(await p.getAttribute('.sl-up-title','aria-expanded'),'true')
  for(const width of [320,375,390,520,610,611,760,999,1000,1024,1200,1201,1360,1920]){
    await p.setViewportSize({width,height:820})
    const fits=await banner.evaluate(b=>{
      const box=b.getBoundingClientRect()
      const controls=[...b.querySelectorAll('a,button')].map(n=>n.getBoundingClientRect())
      return b.scrollWidth<=b.clientWidth+1&&box.right<=innerWidth+1&&controls.every((c,i)=>
        c.width>0&&c.left>=box.left&&c.right<=box.right+1&&controls.slice(i+1).every(r=>
          c.right<=r.left||c.left>=r.right||c.bottom<=r.top||c.top>=r.bottom))
    })
    assert(fits,'Firmware layout at '+width)
  }
  await p.locator('.sl-up-title').press('Space')
  assert(await p.isHidden('.sl-up-content'))
  const trail=p.locator('.sl-trail')
  const pathLabels=()=>trail.locator('a, .sl-step > span:not(.sl-icon)').allTextContents()
  for(const target of ['.sl-up-version','.sl-up-review','.sl-up-link strong']){
    await p.click(target)
    await p.waitForSelector('body[data-page="admin-system-attendedsysupgrade-overview"]')
    assert.deepEqual(await pathLabels(),['Home','System','Attended Sysupgrade'])
    assert.equal(await trail.locator('[aria-current=page]').innerText(),'Attended Sysupgrade')
    await p.evaluate(()=>location.hash='/admin/system/attendedsysupgrade/configuration')
    await p.waitForSelector('body[data-page$="-configuration"]')
    assert.deepEqual(await pathLabels(),['Home','System','Attended Sysupgrade','Configuration'])
    assert(await trail.evaluate(n=>{
      const [home,parent]=n.querySelectorAll('a')
      return getComputedStyle(home).color!==getComputedStyle(parent).color&&
        getComputedStyle(parent).textDecorationLine==='underline'
    }))
    await trail.getByRole('link',{name:'Attended Sysupgrade'}).click()
    await p.waitForSelector('body[data-page$="-overview"]')
    await trail.getByRole('link',{name:'Home'}).click()
    await review.waitFor()
    assert(await p.isHidden('.sl-trail'))
    await p.setViewportSize({width:390,height:844})
  }
  await p.click('.sample-notice > div:last-child button')
  assert(await p.isHidden('.sample-notice'))
  const poll=p.locator('#indicators [data-indicator]')
  // Exercise Bootstrap's native margins with scrollbars that occupy real space.
  const pollFits=async()=>{
    const layout=await poll.evaluate(x=>{
      const n=x.parentElement,h=x.closest('header'),r=x.getBoundingClientRect(),box=n.getBoundingClientRect()
      return [n.scrollWidth<=n.clientWidth,n.scrollHeight<=n.clientHeight,
        r.left>=box.left-1&&r.right<=box.right+1,r.height>=36,
        innerWidth>=1000||h.offsetHeight<80,x.querySelectorAll('.sl-poll-action').length===1]
    })
    assert(layout.every(Boolean),'Polling control at '+p.viewportSize().width+' '+layout)
  }
  for(const width of [320,365,366,390,480,481,550,850,999,1000,1280,1920]){
    await p.setViewportSize({width,height:760})
    await pollFits()
  }
  await p.click('.sl-fold');await pollFits();await p.click('.sl-fold')
  const tint=()=>poll.evaluate(el=>getComputedStyle(el).backgroundColor)
  const live=await tint()
  await poll.press('Space')
  await pollFits()
  assert.notEqual(await tint(),live)
  await p.setViewportSize({width:390,height:844})
  assert.equal(await poll.textContent(),'Paused')
  await poll.press('Enter')
  assert.equal(await poll.textContent(),'Live updates')
  await poll.click()
  assert.equal(await poll.getAttribute('aria-label'),'Resume live updates')
  await poll.click()
  assert.match(await p.innerText('footer'),/Powered by OpenWrt/)
  await p.addStyleTag({content:'footer span{margin-bottom:1em}'})
  assert(await p.evaluate(()=>Array.from(document.querySelectorAll('footer .sl-build span')).every(n=>getComputedStyle(n).marginBottom==='0px')))
  await p.click('.sl-about')
  assert.match(await p.innerText('.sl-dialog'),/ASUS RT-AX52/)
  await p.click('.sl-credits summary')
  assert.match(await p.innerText('.sl-dialog'),/LuCI .*offline sample/)
  assert(await p.evaluate(()=>document.querySelector('.sl-dialog').scrollWidth<=document.querySelector('.sl-dialog').clientWidth))
  await p.keyboard.press('Escape')
  await p.setViewportSize({width:1240,height:820})
  await p.click('.sl-about')
  await p.evaluate(()=>Promise.all(document.querySelector('.sl-dialog').getAnimations().map(a=>a.finished)))
  await p.screenshot({path:'dist/About.png'})
  await p.keyboard.press('Escape')
  await p.evaluate(()=>location.hash='/admin/system/system')
  await p.waitForSelector('#view .sl-field-note')
  await p.evaluate(()=>{
    const c=document.querySelector('#view .cbi-section')
    const group=document.createElement('div')
    group.className='cbi-map'
    group.innerHTML='<h2>System</h2>'
    c.before(group);group.append(c)
  })
  await p.waitForSelector('.cbi-map h2.sl-duplicate',{state:'attached'})
  for(const width of [320,375,390,520,768,854,1024,1440]){
    await p.setViewportSize({width,height:840})
    const result=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,document.querySelector('.cbi-value-field').offsetWidth])
    assert(result[0]<=1&&result[1]>160,JSON.stringify({width,result}))
  }
  await p.evaluate(()=>{
    document.body.dataset.page='admin-system-package-manager'
    document.querySelector('#view').innerHTML='<div class="cbi-section"><div class="controls"><div><label>Disk space</label><div class="cbi-progressbar" title="0% used (268.00 KiB used of 95.64 MiB, 95.38 MiB free)"><div></div></div></div><div><label style="min-width:250px">Filter</label></div><div><label id="action-label">Actions</label></div></div></div>'
  })
  for(const width of [305,320,375,390,540,1024]){
    await p.setViewportSize({width,height:800})
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&getComputedStyle(document.querySelector('.controls .cbi-progressbar'),'::before').whiteSpace==='normal'))
  }
  assert.deepEqual(errors,[])
  console.log('Firmware details, dismiss action, footer, nested title and full-width form controls passed.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
