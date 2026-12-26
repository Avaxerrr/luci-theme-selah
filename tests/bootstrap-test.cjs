// Exercise the packaged enhancement with the captured LuCI menu renderer.
// Local fixture only. No credentials, router requests or user data.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const read=p=>fs.readFileSync(p,'utf8')
const dir='tests/fixtures/www/luci-static/resources/'
const getChildren=read(dir+'getChildren.js')
const renderer=read(dir+'menu-bootstrap.js')
const script=read('staging/www/luci-static/selah/selah.js')
const source=read('dist/Selah.html')
assert(source.includes(script))
const menuTree={children:{}}
const excluded=['admin/status/routesj','admin/status/iptables','admin/system/mounts','admin/network/switch','admin/network/firewall/custom']
const menuDir='tests/fixtures/usr/share/luci/menu.d/'
for(const file of fs.readdirSync(menuDir)){
 for(const [key,item] of Object.entries(JSON.parse(read(menuDir+file)))){
  if(!item.title||excluded.includes(key)||['admin/vpn','admin/services'].includes(key))continue
  let n=menuTree
  for(const part of key.split('/'))n=n.children[part]??={children:{}}
  Object.assign(n,item,{satisfied:true})
 }
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 for(const restricted of [false,true]){
 const errors=[]
 const page=await browser.newPage({offline:true,viewport:{width:1280,height:610}})
 page.setDefaultTimeout(3000)
 page.on('pageerror',e=>errors.push(e.message))
 page.on('request',req=>errors.push(req.url()))
 await page.setContent('<!doctype html><html><head><style>'+source.split('<style>')[1].split('</style>')[0]+'</style></head><body data-page="admin-status-overview"><header><a class="brand" href="/">OpenWrt</a><ul id="topmenu" class="nav" style="display:none"></ul><div id="indicators"><span>Unsaved Changes</span></div></header><div id="maincontent"><div id="tabmenu"></div><div id="view"></div></div><footer><ul id="modemenu"></ul></footer></body></html>')
 await page.addScriptTag({content:script})
 await page.evaluate(({menuTree,getChildren,renderer,restricted})=>{
   if(restricted){
    menuTree.children.admin.children.network.satisfied=false
    menuTree.children.admin.children.system.children.admin.children.dropbear.satisfied=false
   }
   menuTree.children.admin.children.system.children.admin.children.example={
    title:'Example add-on',satisfied:!restricted,children:{},action:{type:'view',path:'example/index'}
   }
   const baseclass={extend:x=>x}
   const E=(tag,attrs,children)=>{
    if(Array.isArray(tag))return document.createDocumentFragment()
    const n=document.createElement(tag)
    for(const [k,v] of Object.entries(attrs||{}))n.setAttribute(k,v)
    if(children)n.append(...(Array.isArray(children)?children:[children]))
    return n
   }
   window.L={env:{requestpath:['admin','status','overview'],dispatchpath:['admin','status','overview']},url:(...parts)=>'/cgi-bin/luci/'+parts.join('/').replace(/^\/+/,'').replaceAll('//','/'),naturalCompare:(a,b)=>a.localeCompare(b),isObject:v=>v&&typeof v==='object'}
   window._=s=>s
   String.prototype.format=function(...args){return this.replace(/%s/g,()=>args.shift())}
   const api=Function('return ({'+getChildren+'})')()
   api.menu=menuTree
   api.load=async()=>menuTree
   const ui={menu:api}
   L.require=async()=>ui
   const menu=Function('baseclass','ui','E',renderer)(baseclass,ui,E)
   menu.__init__()
 },{menuTree,getChildren,renderer,restricted})
 await page.waitForSelector('.sl-ready')
 await page.click('.sl-modes button:last-child')
 assert.equal(await page.locator('.sl-out a').getAttribute('href'),'/cgi-bin/luci/admin/logout')
 assert.equal(await page.locator('.sl-nav a').count(),restricted?19:26)
 await page.keyboard.press('Control+k')
 await page.fill('.sl-query','Port Forwards')
 assert.equal(await page.locator('.sl-matches a').count(),restricted?0:1)
 if(!restricted)assert.equal(await page.locator('.sl-matches a').getAttribute('href'),'/cgi-bin/luci/admin/network/firewall/forwards')
 await page.fill('.sl-query','SSH Access')
 assert.equal(await page.locator('.sl-matches a').count(),restricted?0:1)
 for(const term of ['change wifi password','static ip for device','block a device','ssh port','Example add-on']){
   await page.fill('.sl-query',term)
   const count=await page.locator('.sl-matches a').count()
   assert(restricted?count===0:count>0,term+' restricted='+restricted+' count='+count)
 }
 if(!restricted)assert.equal(await page.locator('.sl-matches a').first().getAttribute('href'),'/cgi-bin/luci/admin/system/admin/example')
 await page.keyboard.press('Escape')
 assert.deepEqual(errors,[])
 console.log(restricted?'Restricted menu passed':'Full Bootstrap menu passed')
 await page.close()
 }
 } finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
