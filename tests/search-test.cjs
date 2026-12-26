const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,ignoreDefaultArgs:['--hide-scrollbars']})
 try{
  const p=await browser.newPage({offline:true,colorScheme:'dark',viewport:{width:1320,height:880}})
  p.setDefaultTimeout(4000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
  const url=pathToFileURL(path.resolve('dist/Selah.html')).href
  await p.goto(url)
  await p.waitForSelector('.sd-hero')
  await p.evaluate(()=>document.fonts.ready)
  const open=async()=>{await p.keyboard.press('Control+k');await p.waitForSelector('.sl-query')}
  const find=async(q,name)=>{
    await p.fill('.sl-query',q)
    assert.equal(await p.locator('.sl-matches a .sl-label').first().innerText(),name,q)
  }
  const go=async(q,name,dest)=>{
    await open();await find(q,name)
    await p.press('.sl-query','Enter')
    await p.waitForSelector('body[data-page="admin-'+dest.replaceAll('/','-')+'"]')
    await p.waitForSelector('dialog[open]',{state:'detached'})
  }
  const highlighted=async name=>{
    await p.waitForFunction(n=>document.querySelector('#view .sl-found .cbi-value-title')?.textContent===n||
      document.querySelector('#view .sl-found')?.textContent===n,name)
  }
  await open()
  await p.click('.sl-example[title="Wi-Fi password"]')
  assert.equal(await p.inputValue('.sl-query'),'Wi-Fi password')
  for(const [q,name] of [
    ['wifi pasword','Wi-Fi password'],['change wifi pw','Wi-Fi password'],['select a wifi channel','Wi-Fi channel'],['dhcp clients','Devices'],['wi-fi passwrod','Wi-Fi password'],['wireless chanel','Wi-Fi channel'],
    ['change my 5 GHz wifi name','Wi-Fi name'],['change my router password','Router password'],
    ['login password','Router password'],['how can I see who is connected to my wifi','Devices'],
    ['how do i change my DNS','WAN DNS servers'],['port forwarding','Port Forwards'],['update selah','Update center'],
    ['reserve ip','Static leases'],['restart router','Reboot'],
    ['ssh key','SSH-Keys'],['update firmware','Update firmware'],['back up settings','Back up settings'],
    ['where is the time zone','Timezone']
  ])await find(q,name)
  await p.fill('.sl-query','<img src=x onerror=alert(1)>')
  assert.equal(await p.locator('.sl-matches a,.sl-matches img').count(),0)
  for(const [width,height] of [[320,568],[390,844],[700,320],[844,390],[1024,600],[1320,840],[1920,1080]]){
    await p.setViewportSize({width,height})
    await p.fill('.sl-query','')
    const input=p.locator('.sl-query')
    const origin=await input.boundingBox()
    const steady=async state=>{
      const box=await input.boundingBox()
      const delta=Math.abs(box.y-origin.y)+Math.abs(box.x-origin.x)
      assert(delta<1,'Search moved '+delta+'px at '+width+'×'+height+' '+state)
      assert(await p.locator('dialog').evaluate(d=>d.getBoundingClientRect().bottom<=innerHeight&&d.scrollHeight<=d.clientHeight+1),'Outer overflow at '+width)
    }
    for(const query of ['wifi','wifi password','no-such-option-1234','','wifi']){
      await input.fill(query)
      await steady(query)
    }
    await input.press('ArrowUp')
    await steady('last result')
    assert(await p.locator('.sl-matches').evaluate(n=>n.scrollTop>0))
    await input.press('ArrowDown')
    await steady('first result')
    assert(await p.evaluate(()=>[...document.querySelectorAll('dialog,.sl-matches,.sl-search-hit')].every(n=>n.scrollWidth<=n.clientWidth+1)),'search overflow '+width)
    if(width===390||width===1320)await p.locator('dialog').screenshot({path:'tools/Find-'+width+'.png',animations:'disabled'})
  }
  await p.keyboard.press('Escape')
  for(const [q,name,dest,field] of [
    ['how do I change my wifi password','Wi-Fi password','network/wireless','Key'],
    ['change DNS','WAN DNS servers','network/network','Use custom DNS servers'],
    ['block a device','Traffic Rules','network/firewall/rules'],
    ['Port forwarding','Port Forwards','network/firewall/forwards'],
    ['change router password','Router password','system/admin/password','Password'],
    ['static IP for device','Static leases','network/dhcp','Static Leases'],
    ['update firmware','Update firmware','system/attendedsysupgrade/overview'],
    ['change my time zone','Timezone','system/system','Timezone'],
    ['NTP client','NTP client','system/system','Enable NTP client'],
    ['DNS cache','DNS cache size','network/dns','DNS cache size'],
    ['WAN MTU','WAN MTU','network/network','Override MTU'],
    ['wi-fi chanel','Wi-Fi channel','network/wireless','Channel']
  ]){
    await go(q,name,dest)
    if(field)await highlighted(field)
  }
  // A real radio requires the user to select Edit. Never open it or toggle anything automatically.
  await p.evaluate(()=>{
    const v=document.querySelector('#view')
    v.innerHTML='<div class="cbi-section-table-row"><button class="cbi-button-action" title="Edit this network">Edit</button></div>'
    window.edits=0
    v.querySelector('button').onclick=()=>{
      window.edits++
      document.body.classList.add('modal-overlay-active')
      const m=document.querySelector('#modal_overlay .modal')
      m.innerHTML='<ul class="cbi-tabmenu"><li class="cbi-tab" data-tab="general"><a href="#">General Setup</a></li><li data-tab="encryption" class="cbi-tab-disabled"><a href="#">Wireless Security</a></li></ul><div><div data-tab="general">Radio</div><div data-tab="encryption" hidden><div class="cbi-value" id="cbi-wireless-demo-_wpa_key"><label class="cbi-value-title">Key</label><input type="password"></div></div></div>'
      m.querySelector('li[data-tab=encryption] a').onclick=e=>{e.preventDefault();m.querySelector('div[data-tab=encryption]').hidden=false}
    }
  })
  await go('wifi password','Wi-Fi password','network/wireless')
  await p.waitForSelector('.sl-direction')
  assert.equal(await p.evaluate(()=>window.edits),0)
  await p.click('#view .sl-found')
  await p.waitForSelector('#modal_overlay .sl-found input:focus')
  assert.equal(await p.evaluate(()=>window.edits),1)
  assert.equal(await p.evaluate(()=>sessionStorage.getItem('selah.search.destination')),null)
  assert.deepEqual(errors,[])
  console.log('Ranked searches, typos, field jumps, responsive widths, keyboard and native modal selection passed.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
