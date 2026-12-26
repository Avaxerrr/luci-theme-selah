/* Selah. Progressive enhancement of the menu LuCI has already authorized. */
(() => {
  'use strict';
  const root = document.documentElement;
  // Bootstrap's CSS URL tracks the LuCI build, which can outlive a theme upgrade.
  // Replace only a stale Selah stylesheet, using the same revision as this script.
  const source=document.currentScript?.src;
  if(source){
    const url=new URL(source);
    const revision=url.searchParams.get('r');
    if(revision&&getComputedStyle(root).getPropertyValue('--selah-revision').trim()!==revision){
      const styles=document.createElement('link');
      styles.rel='stylesheet';
      styles.href=new URL('skin.css'+url.search,url).href;
      document.head.append(styles);
    }
  }
  const system = matchMedia('(prefers-color-scheme: dark)');
  const mobile = matchMedia('(max-width: 999px)');
  const key = 'selah.v1.preferences';
  const read = () => {
    try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; }
  };
  const saved = read() || {};
  // PREFERENCES
  const prefs = {
    design: readDesign(saved.design),
    color: ['light','dark','auto'].includes(saved.color) ? saved.color : 'auto',
    advanced: saved.advanced === true,
    compact: saved.compact === true,
    pins: Array.isArray(saved.pins) ? saved.pins.filter(v => typeof v === 'string') : []
  };
  function save() { try { localStorage.setItem(key, JSON.stringify(prefs)); return true; } catch {return false} }
  let previewDesign;
  function color() {
    const mode=previewDesign?.mode||prefs.color;
    root.dataset.darkmode = String(mode === 'auto' ? system.matches : mode === 'dark');
    applyDesign(previewDesign||prefs.design);
    loginColors(previewDesign||prefs.design);
  }
  // LOGIN
  color();
  system.addEventListener('change', color);

  const menu = document.querySelector('header #topmenu');
  const main = document.getElementById('maincontent');
  if (!menu || !main) {
    // Bootstrap creates its dialog asynchronously on a blank login page.
    if(!brandLogin()){
      const observer=new MutationObserver(()=>{if(brandLogin())observer.disconnect()});
      observer.observe(document.body,{childList:true,subtree:true});
    }
    return;
  }
  const header = menu.closest('header');
  const body = document.body;
  const basic = new Set(['status/overview','status/realtime','network/network','network/wireless','network/dhcp','network/diagnostics','system/system','system/flash','system/reboot']);
  const help = {
    'status/overview':'Check uptime, memory, storage and active connections. The Hide buttons fold sections without changing the router.',
    'status/logs':'System Log shows service events. Kernel Log includes hardware, driver and link messages.',
    'status/realtime':'These graphs show current activity. Bandwidth is the traffic passing through a selected interface, not a speed test.',
    'status/channel_analysis':'Compare nearby Wi-Fi channels before changing a radio. A scan can briefly interrupt wireless traffic.',
    'status/routes':'Inspect active routes here. To configure a static route, open Network → Routing.',
    'status/nftables':'Inspect the active rules here. To edit policies and port forwarding, open Network → Firewall.',
    'status/processes':'Check CPU and memory by process. Stopping a network service may interrupt your connection.',
    'network/network':'Interfaces hold addressing and protocol settings. Devices contains bridge and VLAN options. LAN address changes may interrupt this session.',
    'network/wireless':'Use 2.4 GHz for range and 5 GHz for speed. Wider channels use more spectrum. Editing the Wi-Fi you are using may disconnect you.',
    'network/dhcp':'DHCP assigns local addresses. Static leases reserve an address for a particular device.',
    'network/dns':'DNS resolves names to addresses. Check upstream forwarding and local hostnames here.',
    'network/diagnostics':'Try pinging an IP address and then a hostname to distinguish routing trouble from a DNS problem.',
    'network/routes':'Static routes direct selected destinations through a particular gateway or interface.',
    'network/firewall':'Zones set default policies. Traffic Rules allow or block specific traffic. Port Forwards direct incoming traffic to a local service.',
    'system/system':'Change the hostname, clock or logging settings here. Language and Style lets you switch back to Bootstrap.',
    'system/admin':'Manage the router password, SSH access and trusted keys. Keep an alternate way to sign in before changing access.',
    'system/flash':'Back up the configuration before upgrading. Use your exact model’s firmware image here. Theme packages belong in Software.',
    'system/attendedsysupgrade':'Build an upgrade with available packages. Keep a separate copy of custom packages such as Selah.',
    'system/package-manager':'Review installed software and available space. Check package compatibility before installation.',
    'system/reboot':'Rebooting briefly disconnects clients. A reboot does not reset the configuration.',
    'system/startup':'Choose which services start at boot. Disabling network services can interrupt access.',
    'system/crontab':'Scheduled tasks run on the router clock. Verify your time zone before scheduling jobs.',
    'system/leds':'Assign an LED to a device or event supported by the router.'
  };
  const extras = {
    'network/network':'internet wan lan ipv4 ipv6 bridge vlan devices',
    'network/wireless':'wifi wi-fi ssid channels width radio password',
    'network/firewall':'port forwarding rules nat zones',
    'network/dhcp':'addresses static leases clients',
    'system/admin':'management',
    'system/system':'appearance design time timezone language',
    'status/overview':'memory storage connected devices uptime',
    'status/realtime':'traffic bandwidth connections speed',
    'system/flash':'backup firmware restore',
    'system/package-manager':'install apk packages'
  };
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function label(n, s) { n.title=s; n.setAttribute('aria-label', s); }
  function button(cls, title, fn, text) {
    const b=el('button',cls,text);
    b.type='button'; label(b,title); b.addEventListener('click',fn); return b;
  }
  const glyph = name => el('span','sl-icon sl-'+name);
  function ib(name, title, fn) {
    const b=button('sl-ib',title,fn); b.append(glyph(name)); return b;
  }
  function route(a) {
    const url = a.getAttribute('href') || '';
    const match = url.split('?')[0].match(/(?:^|\/)(admin\/[^?#]+?)\/?$/);
    return match ? match[1] : '';
  }

  function enhance() {
    const items=[];
    let logout=null;
    for (const li of menu.children) {
      const title = li.querySelector(':scope > a');
      if (!title) continue;
      const children=li.querySelectorAll(':scope > ul > li > a');
      for (const a of children.length ? children : [title]) {
        if (!a.getAttribute('href') || a.getAttribute('href')==='#') continue;
        const path=route(a);
        if (path==='admin/logout') { logout=a; continue; }
        const id=path ? path.slice(6) : '';
        items.push({a, id, name:a.textContent.trim(), group:children.length?title.textContent.trim():'Other'});
      }
    }
    if (!items.length) return;
    const overview=items.find(it=>it.id==='status/overview');
    const homeURL=overview?.a.getAttribute('href');
    const subURL=id=>homeURL+(homeURL?.startsWith('#/')?'?selah=':'#selah-')+id;
    const subpage=()=>location.hash.match(/(?:^#selah-|\?selah=)(devices|map|traffic|detail)$/)?.[1];
    if(overview){
      basic.delete('status/realtime');
      const panels=[
        ['devices','Devices','clients ip signal mac leases','Open a device to see signal strength and copy addresses. DHCP leases may outlast a connection.'],
        ['map','Network map','topology ssid connections','This groups Wi-Fi stations by network. Devices with only a lease have no verified link.'],
        ['traffic','Traffic','wan throughput bandwidth graph','Rates come from changes in interface counters between updates. They measure activity, not your maximum speed.']
      ];
      items.splice(items.indexOf(overview)+1,0,...panels.map(([key,name,terms,note])=>{
        const a=el('a'),id='selah/'+key;
        a.href=subURL(key);basic.add(id);extras[id]=terms;help[id]=note;
        return {a,id,name,group:overview.group,virtual:true};
      }));
      help[overview.id]='Select a Wi-Fi network or device for details. Use Detailed view for every original LuCI section and its controls.';
    }
    const drawer=el('div','sl-drawer');
    const nav=el('nav','sl-nav');
    nav.setAttribute('aria-label','Router navigation');
    const modes=el('div','sl-modes');
    const basicBtn=button('','Basic navigation',()=>switchMode(false),'Basic');
    const advancedBtn=button('','Advanced navigation',()=>switchMode(true),'Advanced');
    modes.append(basicBtn,advancedBtn);
    const mini=ib('sliders-horizontal','Toggle navigation mode',()=>switchMode(!prefs.advanced));
    mini.classList.add('sl-mini');
    drawer.append(modes,mini,nav);
    const toggle=ib('panel-left-close','Collapse sidebar',()=>{
      prefs.compact=!prefs.compact; save(); update();
    });
    toggle.classList.add('sl-fold');
    const shade=el('div','sl-shade');
    const mobileToggle=ib('menu','Navigation',()=>open(!body.classList.contains('sl-open')));
    mobileToggle.classList.add('sl-mobile');
    drawer.id='selah-drawer';
    mobileToggle.setAttribute('aria-controls',drawer.id);
    shade.onclick=()=>open(false);
    const title=el('div','sl-headline');
    title.setAttribute('role','heading');title.setAttribute('aria-level','1');
    const star=ib('star','Pin this page',()=>{
      const id=current()?.id;
      if(!id)return;
      prefs.pins=prefs.pins.includes(id)?prefs.pins.filter(v=>v!==id):prefs.pins.concat(id);
      save(); update();
      notify(prefs.pins.includes(id)?'Added to favorites':'Removed from favorites');
    });
    const hint=ib('circle-question-mark','Page help',()=>{
      const item=current();
      const p=el('p','sl-explain',help[item?.id] || 'This page comes from an installed LuCI module. Its settings and permissions are managed by OpenWrt.');
      show(item?.name || 'Page help',p,el('small','sl-note','Basic simplifies the menu. Advanced shows every available entry. The star pins the current section in either mode.'),tourButton());
    });
    const find=button('sl-find','Search settings (Ctrl K)',search);
    find.append(glyph('search'),el('span','sl-prompt','Search settings'),el('kbd','','Ctrl K'));
    const colors=ib('sun','Appearance',()=>{
      const choices=el('div','sl-choices');
      for(const [id,name,g] of [['light','Light','sun'],['dark','Dark','moon'],['auto','System','monitor']]){
        const b=button('sl-color',name,()=>{prefs.color=id; save(); color(); updateColor(); dlg.close()});
        b.append(glyph(g),el('span','',name));
        b.setAttribute('aria-pressed',String(prefs.color===id)); choices.append(b);
      }
      const personal=button('sp-open','Personalize Selah',customize);
      personal.append(glyph('palette'),el('b','','Personalize Selah'),glyph('chevron-right'));
      show('Appearance',choices,personal,tourButton(),el('small','sl-note','Preferences stay in this browser.'));
    });
    const toolbar=el('div','sl-bar');
    const actions=el('div','sl-tools');
    const personalize=button('sp-direct','Personalize Selah',customize);
    personalize.append(glyph('palette'),el('span','','Personalize'));
    actions.append(find,personalize,colors);
    toolbar.append(title,star,hint,actions);
    const dlg=el('dialog','sl-dialog');
    dlg.setAttribute('aria-labelledby','sl-dialog-title');
    let guardEditor=null;
    const closeDialog=()=>guardEditor?guardEditor():dlg.close();
    dlg.addEventListener('click',e=>{if(e.target===dlg)closeDialog()});
    dlg.addEventListener('cancel',e=>{if(guardEditor){e.preventDefault();closeDialog()}});
    function show(name,...content) {
      const box=el('div','sl-content'), head=el('div','sl-dialog-top');
      const h=el('h3','',name);h.id='sl-dialog-title';
      head.append(h,ib('x','Close',closeDialog));
      box.append(head,...content);dlg.replaceChildren(box);
      if(!dlg.open)dlg.showModal();else head.querySelector('button').focus();
      dlg.scrollTop=0;
    }
    function current(){
      const path=body.dataset.page||window.L?.env?.dispatchpath?.join('-')||'';
      if(overview&&(path==='admin-status-overview'||window.L?.env?.dispatchpath?.join('-')==='admin-status-overview'))return items.find(it=>it.id==='selah/'+subpage())||overview;
      return items.find(it=>{
        if(!it.id)return false;
        const prefix='admin-'+it.id.replaceAll('/','-');
        return path===prefix || path.startsWith(prefix+'-');
      });
    }
    function link(it,sub=false) {
      const l=el('a','sl-link');
      l.href=it.a.getAttribute('href');
      if(it===overview)l.href=subURL('home');
      l.dataset.slKey='admin/'+it.id;
      label(l,it.name);
      l.append(el('span','sl-label',it.name));
      if(!sub&&current()===it)l.setAttribute('aria-current','page');
      l.addEventListener('click',ev=>{
        if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey)return;
        if(dlg.open)dlg.close();
        open(false);
        if(it.id&&!basic.has(it.id)&&!prefs.pins.includes(it.id)){prefs.advanced=true;save()}
      });
      return l;
    }
    const children=[];
    // NAVIGATION HELPERS
    // PERSONAL
    // TOUR
    // The signed-in LuCI menu tree supplies allowed tab URLs. Never store URLs or session tokens.
    async function indexTabs(){
      if(typeof window.L?.require!=='function')return;
      try{
        const ui=await window.L.require('ui');
        const tree=await ui.menu.load();
        for(const it of items){
          if(!it.id||it.virtual)continue;
          const parts=['admin',...it.id.split('/')];
          const parent=parts.reduce((node,k)=>node?.children?.[k],tree);
          if(!parent?.children)continue;
          for(const node of ui.menu.getChildren(parent)){
            if(!node.name||!node.title||node.action?.type==='function')continue;
            const a=el('a');a.href=window.L.url(...parts,node.name);
            const name=typeof window._==='function'?window._(node.title):node.title;
            children.push({...it,a,name,group:it.name,child:true});
          }
        }
        updateTrail(current());
      }catch{/* Top-level navigation still works on other LuCI builds. */}
    }
    function search(){
      if(dlg.open||body.classList.contains('modal-overlay-active'))return;
      open(false);
      const q=el('input','sl-query'),list=el('div','sl-matches');
      q.type='search';q.placeholder='Search pages, tabs or settings';q.autocomplete='off';q.setAttribute('aria-label','Search settings');
      q.setAttribute('role','combobox');q.setAttribute('aria-expanded','true');q.setAttribute('aria-autocomplete','list');
      list.id='sl-search-results';q.setAttribute('aria-controls',list.id);list.setAttribute('role','listbox');
      show('Find a setting',q,list);
      let pos=-1;
      function draw(){
        list.replaceChildren();pos=-1;q.removeAttribute('aria-activedescendant');
        const words=q.value.trim().toLowerCase().split(/\s+/);
        const query=words.join(' ');
        if(/^(?:selah |take a )?(?:tour|walkthrough|tutorial|guide|onboarding|get started|getting started)$/.test(query)){
          const a=el('a','sl-link sp-result');a.href='#';
          a.append(el('span','sl-label','Take a tour'),el('small','','Selah'));
          a.onclick=e=>{e.preventDefault();tour()};list.append(a);
        }
        const loginMatch=/\b(login|log in|sign in|signin|sign-in|welcome)\b/.test(words.join(' '));
        const widgetMatch=/\bwidgets?\b/.test(query);
        const designTerms='personalize personalisation personalization personalise selah customize customization customise customisation theme appearance design brand branding name sidebar logo image wallpaper background colour color colors colours accent palette style dark light mode spacing compact motion dashboard layout cards landing preferences settings widgets presets position';
        if(loginMatch||widgetMatch||(q.value.trim()&&words.every(w=>designTerms.includes(w)))){
          const a=el('a','sl-link sp-result');a.href='#';
          a.append(el('span','sl-label',loginMatch?'Login screen':widgetMatch?'Dashboard widgets':'Personalize Selah'),el('small','',loginMatch?'Personalize Selah':'Appearance'));
          const tab=loginMatch?'Login':widgetMatch?'Widgets':/\b(layout|landing|cards?)\b/.test(query)?'Layout':
            /\b(brand|branding|logo|wallpaper|background|subtitle)\b/.test(query)?'Brand':'Style';
          a.onclick=e=>{e.preventDefault();customize(tab)};
          list.append(a);
        }
        const candidates=[...items,...children];
        const matches=candidates.filter(v=>words.every(w=>(v.name+' '+v.group+' '+(v.child?'':extras[v.id]||'')).toLowerCase().includes(w)));
        matches.sort((a,b)=>Number(b.name.toLowerCase().includes(words.join(' ')))-Number(a.name.toLowerCase().includes(words.join(' '))));
        if(q.value.trim()&&view){
          for(const title of view.querySelectorAll('.cbi-value-title')){
            const name=title.textContent.trim();
            if(!title.getClientRects().length||!name||!words.every(word=>name.toLowerCase().includes(word)))continue;
            const a=el('a','sl-link');a.href='#';
            a.append(el('span','sl-label',name),el('small','','On this page'));
            a.onclick=e=>{
              e.preventDefault();dlg.close();
              const target=title.closest('.cbi-value')||title;
              target.scrollIntoView({block:'center'});
              target.querySelector('input:not([type=hidden]),select,textarea')?.focus({preventScroll:true});
            };
            list.append(a);
          }
        }
        const recent=!q.value.trim()?recentPages():[];
        if(recent.length){
          list.append(el('div','sl-kicker','Recently visited'));
          for(const it of recent)list.append(link(it,true));
          list.append(el('div','sl-kicker','All pages'));
        }
        for(const it of matches){
          if(recent.includes(it))continue;
          const a=link(it,true);a.append(el('small','',it.group));list.append(a);
        }
        if(!list.children.length)list.append(el('p','sl-explain','No matching pages or visible fields.'));
        list.querySelectorAll('a').forEach((a,i)=>{a.id='sl-result-'+i;a.setAttribute('role','option')});
      }
      q.oninput=draw;
      q.onkeydown=ev=>{
        const links=list.querySelectorAll('a');
        if(!links.length)return;
        if(ev.key==='Enter'){ev.preventDefault();links[Math.max(pos,0)].click();return}
        if(!['ArrowUp','ArrowDown'].includes(ev.key))return;
        ev.preventDefault();links[pos]?.classList.remove('sl-selected');links[pos]?.removeAttribute('aria-selected');
        pos=ev.key==='ArrowDown'?(pos+1)%links.length:(pos<=0?links.length-1:pos-1);
        links[pos].classList.add('sl-selected');links[pos].setAttribute('aria-selected','true');
        q.setAttribute('aria-activedescendant',links[pos].id);links[pos].scrollIntoView({block:'nearest'});
      };
      draw();q.focus();
    }

    let drawerOwnsInert=false;
    function open(want) {
      const yes=want&&mobile.matches;
      body.classList.toggle('sl-open',yes);
      if(yes&&!main.inert){main.inert=true;drawerOwnsInert=true}
      else if(!yes&&drawerOwnsInert){main.inert=false;drawerOwnsInert=false}
      mobileToggle.setAttribute('aria-expanded',String(yes));
      mobileToggle.replaceChildren(glyph(yes?'x':'menu'));
      label(mobileToggle,yes?'Close navigation':'Open navigation');
      if(yes) {
        drawer.querySelector('[aria-pressed=true]')?.focus();
        const target=nav.querySelector('[aria-current]');
        if(target)nav.scrollTop=Math.max(0,target.offsetTop-nav.clientHeight*.6);
      }
      else if(drawer.contains(document.activeElement)&&mobile.matches)mobileToggle.focus();
    }
    function switchMode(on){
      prefs.advanced=on;save();update();nav.scrollTop=0;
    }
    function updateColor(){
      colors.replaceChildren(glyph(({light:'sun',dark:'moon',auto:'monitor'})[prefs.color]));
      label(colors,'Appearance · '+(prefs.color==='auto'?'System':prefs.color));
    }
    function update(){
      const active=current();
      updateTrail(active);
      title.textContent=active?.name||'OpenWrt';
      const pinned=prefs.pins.includes(active?.id);
      star.hidden=!active?.id;
      label(star,pinned?'Remove from favorites':'Add to favorites');
      star.setAttribute('aria-pressed',String(pinned));
      label(hint,(active?.name||'Page')+' help');
      body.classList.toggle('sl-compact',prefs.compact);
      toggle.replaceChildren(glyph(prefs.compact?'panel-left-open':'panel-left-close'));
      label(toggle,prefs.compact?'Expand sidebar':'Collapse sidebar');
      label(mini,prefs.advanced?'Switch to Basic':'Switch to Advanced');
      basicBtn.setAttribute('aria-pressed',String(!prefs.advanced));
      advancedBtn.setAttribute('aria-pressed',String(prefs.advanced));
      const groups=new Map();
      const add=(name,it)=>{if(!groups.has(name))groups.set(name,[]);groups.get(name).push(it)};
      for(const id of prefs.pins){
        const it=items.find(it=>it.id===id);
        if(it)add('Favorites',it);
      }
      const order=it=>({'status':1,'selah':1,'network':2,'system':3})[it.id.split('/')[0]]||4;
      for(const it of prefs.advanced?items:items.slice().sort((a,b)=>order(a)-order(b))){
        if(!prefs.pins.includes(it.id)&&(prefs.advanced||basic.has(it.id)))add(it.group,it);
      }
      if(!groups.size)for(const it of items)add(it.group,it);
      nav.replaceChildren();
      for(const [name,entries] of groups){
        nav.append(el('div','sl-section',name));
        for(const it of entries)nav.append(link(it));
      }
      const a=nav.querySelector('[aria-current]');
      if(a)nav.scrollTop=Math.max(0,a.offsetTop-nav.clientHeight*.65);
      updateColor();
    }
    const brand=header.querySelector('a.brand');
    const hostname=brand?.textContent.trim()||'OpenWrt';
    function paintBrand(d){
      if(!brand)return;
      const block=el('span','sl-brand'),name=d.name||'Selah';
      block.append(el('b','',name),el('small','',d.subtitle||hostname));
      brand.replaceChildren(block);label(brand,[name,d.subtitle,hostname].filter(Boolean).join(' · '));
    }
    paintBrand(prefs.design);
    if(overview&&current()===overview&&prefs.design.landing!=='home'&&(!location.hash||location.hash===homeURL)){
      const target=subURL(prefs.design.landing);
      try{history.replaceState(history.state,'',target)}catch{location.hash=target.slice(target.indexOf('#'))}
    }
    const signout=el('div','sl-out');
    if(logout){
      // Move LuCI's own link. Its URL, visibility and session behavior stay native.
      label(logout,logout.textContent.trim());
      logout.replaceChildren(glyph('log-out'),el('span','sl-label',logout.textContent.trim()));
      signout.append(logout);
    }
    header.prepend(mobileToggle);
    menu.before(toggle,drawer);
    if(logout)header.append(signout);
    main.prepend(trail,toolbar);
    body.append(shade,dlg,toast);
    body.classList.add('sl-ready');
    update();open(false);
    const view=main.querySelector('#view');
    let routerModel='';
    // UPDATES
    // NATIVE LAYOUT
    if(view)attachGuide(view);
    indexTabs();
    // DASHBOARD
    mobile.addEventListener('change',()=>{open(false);update()});
    document.addEventListener('keydown',ev=>{
      if(body.classList.contains('modal-overlay-active')||dlg.open)return;
      if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='k'){ev.preventDefault();search()}
      if(ev.key==='Escape'&&body.classList.contains('sl-open')){open(false);mobileToggle.focus()}
    });
    window.addEventListener('hashchange',()=>{toast.hidden=true;open(false);update()});
  }
  if(menu.querySelector('a'))enhance();
  else {
    const observer=new MutationObserver(()=>{
      if(!menu.querySelector('a'))return;
      observer.disconnect();enhance();
    });
    observer.observe(menu,{childList:true,subtree:true});
  }
})();
