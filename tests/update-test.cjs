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
  let count=0,result={version:9999,series:'25.12'},bad=[]
  page.on('pageerror',e=>bad.push(e.message))
  await page.route('**/*',async route=>{
    const req=route.request(),url=req.url()
    if(url==='http://demo.test/')return route.fulfill({contentType:'text/html; charset=utf-8',body:html})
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
  assert(await page.getByText('Open Software').isVisible())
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
  assert.deepEqual(bad,[])
  console.log('HTTP warning, private requests, opt-in, daily interval, invalid versions and disabled checks passed.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
