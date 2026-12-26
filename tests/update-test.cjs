// Route every request to a local fixture. No router or external service is contacted.
const {chromium}=require('playwright-core')
const fs=require('node:fs')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  const page=await browser.newPage({viewport:{width:390,height:840}})
  page.setDefaultTimeout(3500)
  const script=fs.readFileSync('staging/www/luci-static/selah/selah.js','utf8')
  const html=fs.readFileSync('dist/Selah.html','utf8').replace('<meta http-equiv="Content-Security-Policy"','<meta data-disabled="preview-only"').replace(script,'').replace('</body>','<script src="/selah.js"></script></body>')
  const fixture=html.replace('href="#/admin/system/package-manager"','href="/cgi-bin/luci/admin/system/package-manager"')
  const path='http://demo.test/cgi-bin/luci/admin/system/package-manager?query=luci-theme-selah'
  let count=0,result={version:9999,series:'25.12'},bad=[]
  page.on('pageerror',e=>bad.push(e.message))
  await page.route('**/*',async route=>{
    const req=route.request(),url=req.url()
    if(url==='http://demo.test/'||url===path)return route.fulfill({contentType:'text/html; charset=utf-8',body:url===path?
      fixture.replace('<script src="/selah.js">','<script>document.body.dataset.page="admin-system-package-manager"</script><script src="/selah.js">'):fixture})
    if(url==='http://demo.test/selah.js')return route.fulfill({contentType:'application/javascript; charset=utf-8',body:script})
    if(url==='https://avaxerrr.github.io/luci-theme-selah/latest.json'){
      count++
      if(req.headers().referer||req.headers().cookie)bad.push('metadata leak')
      return route.fulfill({headers:{'Access-Control-Allow-Origin':'*'},json:result})
    }
    bad.push(url);await route.abort()
  })
  await page.goto('http://demo.test/')
  await page.click('.sl-insecure')
  assert(await page.isVisible('.sl-connection'))
  assert.equal(count,0)
  await page.click('.sl-check')
  await page.waitForSelector('.sl-release-dot')
  assert.equal(count,1)
  const review=page.locator('.sl-offer .sl-review')
  assert(await review.isVisible())
  assert.equal(await review.getAttribute('href'),path+'#selah-review')
  if(process.env.SELAH_AUDIT)await page.screenshot({path:'tools/ReviewSelah.png'})
  result={version:'<script>',series:'25.12'}
  await page.click('.sl-check')
  await page.getByText(/Could not check/).waitFor()
  assert(!await page.isVisible('.sl-release-dot'))
  result.version=1
  await page.check('.sl-check-opt input')
  await page.getByText(/No newer/).waitFor()
  await page.reload()
  await page.click('.sl-about')
  assert.equal(count,3)
  assert(await page.isChecked('.sl-check-opt input'))
  const local=fs.readFileSync('VERSION','utf8').trim()
  const [major,minor=0,patch=0]=local.split('.').map(Number)
  assert.equal(await page.innerText('.sl-about-logo + b'),'Selah v'+local)
  for(const [release,expected] of [
    [local,/No newer/],
    [major+'.0',/No newer/],
    [[major,minor,patch+1].join('.'),/is available/],
    [[major,minor+10].join('.'),/is available/],
    ['1.01',/Could not check/],['1.2.3.4',/Could not check/],
    [String(major+1),/Could not check/]
  ]){
    result={version:major,release,series:'25.12'}
    await page.click('.sl-check')
    await page.locator('.sl-check-result').filter({hasText:expected}).waitFor()
    if(expected.test('is available'))assert((await page.innerText('.sl-check-result')).includes('v'+release+' '))
  }
  await page.uncheck('.sl-check-opt input')
  await page.keyboard.press('Escape')
  for(const width of [320,390,420,560,1050,1440]){
    await page.setViewportSize({width,height:844})
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  }
  // Health checks run only on demand, reuse LuCI permissions and never execute commands.
  await page.evaluate(key=>{
    window.healthCalls=[]
    window.L={require:async name=>{
      if(name==='rpc')return {declare:spec=>async all=>{
        healthCalls.push([spec.object,spec.method,all])
        return {packages:{'luci-theme-bootstrap':'26','luci-theme-selah':document.querySelector('.sl-build b').innerText.slice(7)+'-r1'}}
      }}
      if(name==='fs')return {read:async file=>{
        healthCalls.push(file)
        if(window.restricted)throw Error('denied')
        if(file.endsWith('.pem'))return key
        return window.changed?'other':'https://avaxerrr.github.io/luci-theme-selah/apk/packages.adb\n'
      }}
    }}
  },fs.readFileSync('keys/selah.pub.pem','utf8'))
  await page.click('.sl-center')
  assert.deepEqual(await page.evaluate(()=>healthCalls),[])
  await page.getByRole('button',{name:'Check installation'}).click()
  await page.waitForSelector('.sr-health .sr-action')
  assert.deepEqual(await page.evaluate(()=>healthCalls),[
    ['rpc-sys','packagelist',true],'/etc/apk/repositories.d/selah.list','/etc/apk/keys/selah.pub.pem'])
  assert.equal(await page.locator('.sr-health dd[data-state=ok]').count(),6)
  if(process.env.SELAH_AUDIT)await page.screenshot({path:'tools/Health.png'})
  await page.evaluate(()=>window.changed=true)
  await page.click('.sr-health button')
  await page.getByText('Different',{exact:true}).waitFor()
  await page.evaluate(()=>window.restricted=true)
  await page.click('.sr-health button')
  await page.waitForSelector('.sr-health button')
  assert.equal(await page.locator('.sr-health dd').filter({hasText:'Unavailable'}).count(),2)
  await page.keyboard.press('Escape')
  await page.goto(path+'#selah-review')
  await page.evaluate(()=>{
    // A LuCI software view with a stale list, another package and no write actions.
    const v=document.querySelector('#view')
    v.innerHTML='<input name="filter" value="luci-theme-selah"><button data-command="update">Update lists</button><ul class="cbi-tabmenu mode"><li data-mode="updates"><a href="#">Updates</a></li></ul><table id="packages"><tbody><tr><td>Another package</td><td><div class="btn" data-action="upgrade" data-package="another">Upgrade</div></td></tr></tbody></table>'
    window.calls=[]
    v.querySelector('li').onclick=e=>{e.preventDefault();e.currentTarget.classList.add('cbi-tab')}
    v.querySelector('button').onclick=()=>{
      calls.push('refresh')
      v.querySelector('tbody').insertAdjacentHTML('beforeend','<tr><td>luci-theme-selah</td><td><div class="btn" data-action="upgrade" data-package="luci-theme-selah">Upgrade</div></td></tr>')
    }
    v.querySelector('table').onclick=e=>calls.push(e.target.dataset.package)
  })
  const action=page.locator('.sl-package-review button')
  await action.waitFor()
  assert.deepEqual(await page.evaluate(()=>calls),[])
  assert.equal(await action.innerText(),'Update lists…')
  await action.click()
  assert.equal(await action.innerText(),'Upgrade…')
  assert.deepEqual(await page.evaluate(()=>calls),['refresh'])
  await page.evaluate(()=>{window.L={require:async()=>({declare:()=>async()=>({packages:{'luci-theme-selah':'999-r1'}})})}})
  await action.click()
  assert.deepEqual(await page.evaluate(()=>calls),['refresh','luci-theme-selah'])
  assert(!await page.isVisible('.sl-reload'))
  await page.evaluate(()=>document.querySelector('#packages [data-package="luci-theme-selah"]').closest('tr').remove())
  await page.locator('.sl-reload').waitFor()
  await page.getByText('Selah v999 installed',{exact:true}).waitFor()
  await page.fill('input[name="filter"]','other')
  assert(!await page.isVisible('.sl-package-review'))
  assert.deepEqual(bad,[])
  console.log('HTTP warning, private requests, opt-in, daily interval, invalid versions and disabled checks passed.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
