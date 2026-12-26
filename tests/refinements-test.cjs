const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,ignoreDefaultArgs:['--hide-scrollbars']})
 try{
  const p=await browser.newPage({offline:true,colorScheme:'dark',viewport:{width:1350,height:850},reducedMotion:'reduce'})
  p.setDefaultTimeout(4000)
  const problems=[]
  p.on('pageerror',e=>problems.push(e.message))
  p.on('request',r=>{if(/^https?:/.test(r.url()))problems.push(r.url())})
  const url=pathToFileURL(path.resolve('dist/Selah.html')).href
  await p.goto(url+'#updates')
  const shot=async name=>{
    if(process.env.SELAH_AUDIT)await p.screenshot({path:'tools/'+name+'.png',animations:'disabled'})
  }
  await p.waitForSelector('.sl-system-update')
  await p.evaluate(()=>document.fonts.ready)
  assert.match(await p.innerText('.sl-system-update'),/25\.12\.7/)
  assert(await p.isDisabled('.sl-theme-update .sl-check'))
  await shot('Center')
  await p.click('.sl-system-update .sr-action')
  await p.waitForSelector('.sr-steps')
  const kit=p.locator('.sr-steps a').first(),version=require('fs').readFileSync('VERSION','utf8').trim()
  assert.equal(await kit.getAttribute('href'),'https://github.com/Avaxerrr/luci-theme-selah/releases/download/v'+version+'/Selah-v'+version+'.zip')
  const [file]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'Export design'}).click()])
  const data=JSON.parse(require('fs').readFileSync(await file.path(),'utf8'))
  assert.deepEqual(Object.keys(data),['format','preferences'])
  assert.equal(data.format,'selah-style-1')
  await shot('Prepare')
  for(const width of [320,390,760,1350]){
    await p.setViewportSize({width,height:840})
    assert(await p.locator('.sl-dialog').evaluate(d=>d.scrollWidth<=d.clientWidth+1))
  }
  await p.getByRole('button',{name:'Check installation'}).click()
  await p.getByText(/Open Selah on the router/).waitFor()
  await p.keyboard.press('Escape')
  await p.waitForSelector('.sd-hero')
  const open=async()=>{await p.keyboard.press('Control+k');await p.waitForSelector('.sl-query')}
  const query=async text=>p.fill('.sl-query',text)
  await open()
  for(const [key,name] of [['192.168.42.134','Garden relay'],['02-00-00-00-01-02','iPhone'],['printer','Printer']]){
    await query(key)
    assert.equal(await p.innerText('.sl-device-hit .sl-label'),name)
    assert.match(await p.innerText('.sl-matches'),/devices/i)
  }
  assert.match(await p.innerText('.sl-device-hit'),/lease only/i)
  await p.keyboard.press('Enter')
  assert.match(await p.innerText('.sd-info'),/192\.168\.42\.135/)
  await p.keyboard.press('Escape')
  await open();await query('wifi')
  await shot('Results')
  assert(await p.locator('.sl-matches .sl-kicker').count()>=2)
  await query('update center')
  await p.keyboard.press('Enter')
  await p.click('.sl-system-update a:first-child')
  await p.waitForSelector('body[data-page^=admin-system-attendedsysupgrade]')
  await p.click('.sr-reminder .sr-action')
  await p.waitForSelector('.sr-steps')
  await p.keyboard.press('Escape')
  await p.click('.sl-center')
  assert.match(await p.innerText('.sl-system-update'),/Check for firmware/)
  await p.keyboard.press('Escape')
  for(let i=0;i<2;i++){
    await open();await query('wifi password');await p.keyboard.press('Enter')
    await p.waitForSelector('body[data-page=admin-network-wireless]')
  }
  await open()
  assert.match(await p.getAttribute('.sl-example:first-child','aria-label'),/frequent/)
  assert(await p.locator('.sl-example[title="Wi-Fi name"]').count())
  assert(!/192\.168|printer|password/i.test(await p.evaluate(()=>sessionStorage.getItem('selah.search.frequent'))))
  await p.keyboard.press('Escape')
  await p.evaluate(()=>{
    const indicator=document.createElement('span')
    indicator.dataset.indicator='uci-changes';indicator.dataset.clickable='true'
    indicator.textContent='Unsaved Changes: 2'
    indicator.onclick=()=>window.reviews=(window.reviews||0)+1
    document.querySelector('#indicators').append(indicator)
    document.querySelector('#maincontent').insertAdjacentHTML('afterbegin','<div class="alert-message error" style="display:flex"><div>RPC call timed out <b>Original details</b></div><div><button class="btn">Dismiss</button></div></div>')
    document.querySelector('#view').insertAdjacentHTML('afterbegin','<div class="cbi-value"><label class="cbi-value-title">WMM mode</label><div class="cbi-value-field"><input type="checkbox"></div></div>')
  })
  await p.waitForSelector('.sl-pending')
  await p.evaluate(()=>document.querySelector('[data-indicator=uci-changes]').firstChild.data='Unsaved Changes: 3')
  await p.waitForSelector('.sl-pending:has-text("Changes: 3")')
  await p.click('.sl-pending')
  assert.equal(await p.evaluate(()=>window.reviews),1)
  assert.match(await p.innerText('.sl-error-help'),/connection/)
  assert.equal(await p.innerText('.alert-message.error b'),'Original details')
  await p.click('.sl-definition summary')
  assert.match(await p.innerText('.sl-definition[open]'),/voice/)
  await shot('Pending')
  assert.equal(await p.locator('.alert-message.error > div:first-child .sl-error-help').count(),1)
  await p.evaluate(()=>document.querySelector('.alert-message.error').remove())
  await p.evaluate(()=>document.querySelector('[data-indicator=uci-changes]').remove())
  await p.waitForSelector('.sl-pending',{state:'hidden'})
  await p.evaluate(()=>location.hash='/admin/status/overview?selah=devices')
  await p.fill('.sd-filter','does not exist')
  await p.click('[title="Clear filters"]')
  assert.equal(await p.locator('.sd-list .sd-row').count(),5)
  await p.click('.sl-modes button:last-child')
  const ids=await p.evaluate(()=>Object.keys(samples))
  assert(ids.length>=36)
  for(const width of [1350,390,320]){
    await p.setViewportSize({width,height:width===320?568:850})
    await p.emulateMedia({colorScheme:width===390?'light':'dark'})
    for(const [i,id] of ids.entries()){
      await p.evaluate(key=>location.hash='/'+key,id)
      await p.waitForSelector('body[data-page="'+id.replaceAll('/','-')+'"]')
      await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
      const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)
      if(overflow>1)problems.push([id,width,overflow])
      if(width!==320)await shot('audit-'+width+'-'+i)
    }
    await p.click('.sl-center')
    assert(await p.locator('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
    await shot('Center'+width)
    await p.keyboard.press('Escape')
    if(width<1000){
      await p.click('.sl-mobile')
      assert(await p.locator('.sl-nav .sl-link').first().evaluate(a=>a.getBoundingClientRect().height>=44))
      await p.keyboard.press('Escape')
    }
  }
  await p.evaluate(()=>{
    document.querySelector('#modal_overlay .modal').innerHTML='<h4>Review changes</h4><p>Confirm the changes listed above.</p><div class="button-row"><button class="btn">Cancel</button><button class="btn cbi-button-positive">Save &amp; Apply</button><button class="btn cbi-button-negative">Revert changes</button></div>'
    document.body.classList.add('modal-overlay-active')
  })
  for(const width of [320,390,1350]){
    await p.setViewportSize({width,height:640})
    const modal=p.locator('#modal_overlay .modal')
    await modal.waitFor({state:'visible'})
    assert(await modal.evaluate(node=>node.scrollWidth<=node.clientWidth+1&&[...node.querySelectorAll('button')].every(b=>b.getBoundingClientRect().right<=innerWidth&&b.offsetHeight>=42)))
    await shot('Confirm'+width)
  }
  assert.deepEqual(problems,[])
  console.log('Device search, frequent suggestions, updates, change review, error hints and '+ids.length+' preview pages at three widths passed.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
