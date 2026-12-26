const {chromium}=require('playwright-core')
const path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await browser.newPage({viewport:{width:1320,height:725},offline:true,colorScheme:'dark'})
  p.setDefaultTimeout(3500)
  await p.goto(pathToFileURL(path.resolve('dist/Selah.html')).href)
  await p.click('.sample-notice > div:last-child button')
  await p.click('.sl-modes button:last-child')
  await p.click('.sl-nav [data-sl-key="admin/system/crontab"]')
  await p.hover('.sl-nav [data-sl-key="admin/system/attendedsysupgrade"]')
  await p.evaluate(()=>document.fonts.ready)
  const flash=p.locator('.sl-nav [data-sl-key="admin/system/flash"] .sl-label')
  assert(await flash.evaluate(el=>el.clientHeight<=parseFloat(getComputedStyle(el).lineHeight)+1),'Backup label wraps')
  const nav=await p.locator('.sl-nav').evaluate(n=>{
   const links=[...n.querySelectorAll('.sl-link')].map(x=>x.getBoundingClientRect())
   return [Math.min(...links.map(l=>n.getBoundingClientRect().right-l.right)),
     Math.min(...links.slice(1).map((l,i)=>l.top-links[i].bottom)),n.scrollWidth-n.clientWidth]
  })
  assert(nav[0]>=8&&nav[1]>=3&&nav[2]<2,'Sidebar clearance '+nav)
  await p.locator('.sl-nav').screenshot({path:'tools/Sidebar.png',animations:'disabled'})
  for(const [route,area,controls,name] of [
    ['system/system','#localtime','#localtime,#localtime+br+.control-group button','Clock'],
    ['system/admin/sshkeys','.cbi-dynlist','.cbi-dynlist>.add-item>*','Keys'],
    ['status/nftables','.nft-chain','.nft-rules td>.ifacebadge','Rules']
  ]){
    await p.evaluate(id=>location.hash='/admin/'+id,route)
    await p.waitForSelector('#view '+area)
    if(name==='Rules')await p.waitForSelector('#view .nft-rules td[data-title]')
    for(const width of [1450,1050,768,390,320]){
      await p.setViewportSize({width,height:875})
      const region=name==='Clock'?'.cbi-value:has(#localtime)':area
      const problem=await p.evaluate(([selector,region])=>{
        const bottom=document.querySelector('#view '+region).getBoundingClientRect().bottom
        const items=[...document.querySelector('#view').querySelectorAll(selector)].map(x=>x.getBoundingClientRect())
        if(items.length<2)return 'Missing samples'
        for(const [i,a] of items.entries()){
          if(a.bottom>bottom+1)return 'Outside section '+i
          if(a.bottom>document.querySelector('#view').getBoundingClientRect().bottom+1)return 'Outside view '+i
          if(a.left<0||a.right>innerWidth+1)return 'Offscreen '+i
          for(const b of items.slice(i+1)){
            const gap=Math.max(b.left-a.right,a.left-b.right,b.top-a.bottom,a.top-b.bottom)
            if(gap<6)return 'Insufficient spacing '+gap+' at '+i
          }
        }
      },[controls,region])
      if(width===1450||width===390)await p.locator('#view '+region).first().screenshot({path:'tools/'+name+width+'.png',animations:'disabled'})
      assert(!problem,route+' '+width+' '+problem)
    }
  }
  console.log('Sidebar scrollbar and hover clearance, clock, SSH and firewall spacing passed at five widths.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
