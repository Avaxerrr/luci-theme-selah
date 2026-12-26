    // Static hints are joined to the signed-in menu. They cannot create a route.
    // Entries are [title, synonyms, field labels, tab, editor, option name].
    const guides={
      'network/wireless':[
        ['Wi-Fi password','wifi key passphrase wpa psk network password','Key|WPA passphrase','Wireless Security','Wi-Fi','_wpa_key'],
        ['Wi-Fi name','rename ssid essid network name','ESSID|SSID|Network SSID','General Setup','Wi-Fi','ssid'],
        ['Hide Wi-Fi name','hide ssid invisible broadcast','Hide ESSID|Hide SSID','General Setup','Wi-Fi','hidden'],
        ['Wi-Fi encryption','wpa2 wpa3 sae wifi security authentication','Encryption','Wireless Security','Wi-Fi','encryption'],
        ['Wi-Fi channel','radio frequency 2.4ghz 5ghz','Channel|Operating frequency','General Setup','Wi-Fi','_freq'],
        ['Channel width','bandwidth wifi width 20mhz 40mhz 80mhz 160mhz','Width|Channel width|Operating frequency','General Setup','Wi-Fi','_freq'],
        ['Transmit power','tx power wifi strength','Maximum transmit power|Transmit power','General Setup','Wi-Fi','txpower'],
        ['Country code','wifi country regulatory region','Country code','General Setup','Wi-Fi','country'],
        ['Beacon interval','wifi beacon','Beacon interval','Advanced Settings','Wi-Fi','beacon_int'],
        ['MAC address filter','wifi mac filtering blacklist whitelist allow deny clients','MAC address filter','MAC-Filter','Wi-Fi','macfilter'],
        ['Client isolation','isolate clients ap isolation','Isolate clients','Advanced Settings','Wi-Fi','isolate'],
        ['WMM mode','wifi multimedia qos','WMM mode','General Setup','Wi-Fi','wmm'],
        ['Wireless mode','wifi mode access point repeater client','Mode','General Setup','Wi-Fi','mode']
      ],
      'network/network':[
        ['WAN DNS servers','change dns custom dns internet dns provider nameserver cloudflare google dns settings','Use custom DNS servers|Use DNS servers advertised by peer','Advanced Settings','WAN','dns'],
        ['WAN protocol','internet connection type pppoe dynamic ip dhcp client','Protocol','General Settings','WAN','proto'],
        ['WAN MTU','packet size maximum transmission unit','Override MTU|MTU','Advanced Settings','WAN','mtu'],
        ['LAN IP address','local router ip gateway ip ipv4 address static ip subnet','IPv4 address','General Settings','LAN','ipaddr'],
        ['DHCP server','enable disable lan dhcp server','Ignore interface','DHCP Server','LAN','ignore'],
        ['DHCP lease time','lease duration expires expiry','Lease time','DHCP Server','LAN','leasetime'],
        ['DHCP address pool','dhcp ip range starting start address','Start','DHCP Server','LAN','start'],
        ['DHCP client limit','dhcp pool size maximum clients','Limit','DHCP Server','LAN','limit'],
        ['IPv6 assignment length','lan ipv6 prefix','IPv6 assignment length','Advanced Settings','LAN','ip6assign'],
        ['Packet steering','cpu network performance','Packet Steering','Global network options','','packet_steering'],
        ['IPv6 ULA prefix','local ipv6 address','IPv6 ULA prefix','Global network options'],
        ['Bridge VLAN filtering','vlan tagging 802.1q','Enable VLAN filtering','Bridge VLAN filtering','bridge'],
        ['Network devices','ethernet ports bridge adapter switch','','Devices']
      ],
      'network/dhcp':[
        ['Static leases','static ip for device assign fixed ip dhcp reservation reserve ip mac address binding permanent ip','Static Leases|Static DHCP Leases','','','__static_leases__'],
        ['DHCP logging','log dhcp requests','Log DHCP requests','Log Files','','logdhcp'],
        ['Authoritative DHCP','authoritative','Authoritative','General','','authoritative'],
        ['Lease file','dhcp lease file path','Lease file','General','','leasefile'],
        ['DHCP relay','relay agent','','Relay']
      ],
      'network/dns':[
        ['DNS forwarding','dns forwarders upstream servers dnsmasq','DNS forwards|DNS forwardings','Forwards','','server'],
        ['DNS cache size','cached queries resolver cache','Size of DNS query cache|DNS cache size','Cache','','cachesize'],
        ['DNSSEC','secure dns validation','DNSSEC|Enable DNSSEC','DNSSEC','','dnssec'],
        ['Local domain','domain suffix lan dns','Local domain','General','','domain'],
        ['Domain required','domain required','Domain required','General','','domainneeded'],
        ['DNS records','local dns hostname host records','','DNS Records'],
        ['DNS server port','dns listen port','DNS server port','Devices & Ports','','port'],
        ['Filter private addresses','private dns filter','Filter private|Filter private addresses','Filter','','boguspriv']
      ],
      'network/routes':[
        ['Static IPv4 routes','static route gateway metric','','Static IPv4 Routes'],
        ['Static IPv6 routes','ipv6 routes gateway','','Static IPv6 Routes'],
        ['IPv4 rules','policy routing ipv4','','IPv4 Rules'],
        ['IPv6 rules','policy routing ipv6','','IPv6 Rules']
      ],
      'network/firewall/zones':[
        ['Firewall zones','lan wan policy default firewall','Zones'],
        ['SYN flood protection','tcp syn flood','Enable SYN-flood protection','','','synflood_protect'],
        ['Software flow offloading','nat acceleration software offload','Software flow offloading|Routing/NAT Offloading'],
        ['Hardware flow offloading','hardware acceleration nat offload','Hardware flow offloading|Routing/NAT Offloading']
      ],
      'network/firewall/forwards':[['Port Forwards','port forwarding forward port open ports redirect dnat game server']],
      'network/firewall/rules':[
        ['Traffic Rules','block a device block internet access control restrict client allow deny traffic firewall rules parental controls'],
        ['Time restrictions','schedule block time firewall','Time restrictions|Start time','Time Restrictions','rule']
      ],
      'network/firewall/snats':[['NAT Rules','masquerade source nat snat']],
      'network/firewall/ipsets':[['IP Sets','ipset address lists']],
      'network/diagnostics':[['Diagnostics','ping traceroute nslookup dns lookup connectivity test latency']],
      'system/system':[
        ['Hostname','router name host name rename router','Hostname','General Settings','','hostname'],
        ['Timezone','time zone router clock country manila','Timezone','General Settings','','zonename'],
        ['Local time','sync clock browser local time','Local time','General Settings','','_systime'],
        ['System log buffer size','logging log size','System log buffer size','Logging','','log_size'],
        ['External system log server','remote syslog address logging','External system log server','Logging','','log_ip'],
        ['NTP client','sync time ntp time synchronization','Enable NTP client','Time Synchronization','','enabled'],
        ['NTP server','provide time ntp server','Provide NTP server','Time Synchronization','','enable_server'],
        ['Language','luci language translation','Language','Language and Style','','_lang'],
        ['LuCI theme','switch theme bootstrap default skin design language and style','Design','Language and Style','','_mediaurlbase']
      ],
      'system/admin/password':[['Router password','login password administrator admin root password reset password','Password','','','pw1']],
      'system/admin/dropbear':[
        ['SSH Access','dropbear remote shell ssh access'],
        ['SSH port','dropbear server ssh port','Port','','','Port'],
        ['SSH password authentication','ssh login password','Password authentication','','','PasswordAuth'],
        ['SSH root login','allow root logins with password','Allow root logins with password','','','RootPasswordAuth']
      ],
      'system/admin/sshkeys':[['SSH keys','public keys authorized keys ssh key']],
      'system/admin/uhttpd':[
        ['Redirect to HTTPS','force https secure web ui ssl tls redirect','Redirect to HTTPS','','','redirect_https'],
        ['HTTPS listeners','https web port luci secure port','HTTPS listeners|Listen on HTTPS addresses'],
        ['HTTP listeners','http web port luci','HTTP listeners|Listen on HTTP addresses']
      ],
      'system/admin/repokeys':[['Repo public keys','apk signing keys trusted repository']],
      'system/attendedsysupgrade/overview':[['Update firmware','openwrt firmware upgrade update router attended sysupgrade asu check updates']],
      'system/attendedsysupgrade/configuration':[
        ['Advanced mode','firmware advanced mode custom packages','Advanced mode','','','advanced_mode'],
        ['Firmware server','sysupgrade server url','Server URL|Server','','','url']
      ],
      'system/flash':[
        ['Back up settings','backup configuration download archive restore backup','Backup / Restore|Backup / Restore configuration'],
        ['Flash firmware image','manual upload firmware sysupgrade bin','Flash new firmware image'],
        ['Factory reset','restore factory defaults erase reset router settings','Reset to defaults|Reset to factory defaults']
      ],
      'system/package-manager':[['Software','install uninstall upgrade packages apk package manager update selah theme refresh lists']],
      'system/crontab':[['Scheduled tasks','cron crontab schedule scripts automatic reboot']],
      'system/startup':[['Startup','services init scripts boot enable disable autostart']],
      'system/reboot':[['Reboot','restart router power cycle']],
      'status/logs/syslog':[['System log','logs errors syslog events']],
      'status/logs/dmesg':[['Kernel log','dmesg logs']],
      'status/channel_analysis':[['Channel analysis','wifi interference scan congestion']],
      'status/realtime/connections':[['Connections','active tcp udp connections conntrack']],
      'selah/devices':[['Devices','dhcp clients connected devices who connected wifi phone laptop signal ip address leases online using network device name rename label']],
      'selah/traffic':[['Traffic','live speed bandwidth usage upload download internet graph']],
      'selah/map':[['Network map','network topology']]
    };

    const normalize=s=>s.toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'')
      .replace(/wi[\s‑-]*fi|wlan|wireless/g,'wifi').replace(/pass\s*word|passcode|passwd/g,'password')
      .replace(/\b(?:pw|pwd|passcode)\b/g,'password').replace(/time zone/g,'timezone').replace(/(\d)\s+(ghz|mhz)/g,'$1$2')
      .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
    const terms=s=>normalize(s).split(' ').filter(Boolean);
    const same=(a,b)=>normalize(a)===normalize(b);
    const filler=new Set(('a an the for how i my do does can to in on of is where please want me find change set configure '+
      'show see settings turn enable disable edit what accessing get switch using off search select forgot would like').split(' '));
    const compactQuery=s=>{
      const raw=terms(s.slice(0,128));
      const core=raw.filter(w=>!filler.has(w));
      if(core.join(' ')==='dhcp clients')return ['connected','devices'];
      if(core.join(' ')==='dns'&&raw.some(w=>['change','set','configure','edit'].includes(w)))return ['wan','dns'];
      if(core.includes('wifi')&&core.length>2)return core.filter(w=>!['2','4ghz','5ghz','6ghz','2ghz','ghz','band'].includes(w)).slice(0,12);
      return (core.length?core:raw).slice(0,12);
    };
    // One edit or swapped neighbors. Short identifiers such as IP and DNS must match directly.
    function closeWord(a,b){
      if(a.length<4||b.length<4||Math.abs(a.length-b.length)>1)return false;
      let i=0;
      while(i<a.length&&a[i]===b[i])i++;
      if(a.length!==b.length)return a.length>b.length?a.slice(i+1)===b.slice(i):b.slice(i+1)===a.slice(i);
      return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
    }
    function searchable(entry){
      entry.normal=normalize(entry.name);
      entry.primary=terms(entry.name);
      entry.synonyms=normalize(entry.alias||'');
      entry.secondary=terms([entry.alias,entry.tab,entry.labels,entry.path].join(' '));
      return entry;
    }
    function rank(item,words){
      const phrase=words.join(' ');
      if(item.normal===phrase)return 1000+(item.row?30:item.id==='network/wireless'?10:0);
      let score=item.row?36:item.guide?6:0;
      if(item.synonyms.startsWith(phrase))score+=35;
      for(const w of words){
        const direct=item.primary.includes(w)?60:item.primary.some(t=>t.startsWith(w))?42:
          item.secondary.includes(w)?32:item.secondary.some(t=>t.startsWith(w))?18:
          item.primary.some(t=>closeWord(w,t))?14:item.secondary.some(t=>closeWord(w,t))?7:0;
        if(!direct)return -1;
        score+=direct;
      }
      if(item.normal.startsWith(phrase))score+=60;
      if(item.synonyms.includes(phrase))score+=20;
      return score-item.primary.length;
    }
    const routeId=it=>it.virtual?it.id:route(it.a).slice(6);
    let searchIndex,refreshSearch;
    function settingIndex(){
      if(searchIndex)return searchIndex;
      const index=[];
      for(const it of [...items,...children]){
        const id=routeId(it);
        if(!id)continue;
        const defs=Object.hasOwn(guides,id)?guides[id]:[];
        const parent=it.child?items.find(x=>x.id===it.id):it;
        const parts=[...new Set([parent?.group,parent?.name,it.name].filter(Boolean))];
        const path=parts.join(' › ');
        let alias=it.child?'':extras[id]||'';
        defs.forEach(([name,keywords,labels='',tab='',editor='',option=''],i)=>{
          if(!labels&&!tab&&same(name,it.name)){alias+=' '+keywords;return}
          const context=[...parts];
          if(same(name,it.name))context.pop();
          if(editor)context.push(editor==='Wi-Fi'?'Edit network':editor==='rule'?'Edit rule':editor);
          if(tab&&!context.includes(tab))context.push(tab);
          index.push(searchable({name,alias:keywords,labels,tab,editor,option,it,id,guide:id+':'+i,path:context.join(' › ')}));
        });
        if(!defs.some(([name,,labels,tab])=>(labels||tab)&&same(name,it.name)))
          index.push(searchable({name:id==='status/realtime/wireless'?'Wireless graph':it.name,it,id,alias,path:parts.slice(0,-1).join(' › ')||it.group}));
      }
      return searchIndex=index;
    }

    const visible=n=>!!n?.getClientRects().length&&getComputedStyle(n).visibility==='visible';
    const fieldName=n=>n.textContent.trim().replace(/:$/,'');
    const rowFor=n=>n.closest('.cbi-value')||n;
    const pendingKey='selah.search.destination';
    let cancelJump=()=>{};
    function focusResult(row){
      document.querySelectorAll('.sl-found').forEach(n=>n.classList.remove('sl-found'));
      const field=[...row.querySelectorAll('input:not([type=hidden]):not(:disabled),select:not(:disabled),textarea:not(:disabled),[role=combobox]')].find(visible);
      if(field)field.focus({preventScroll:true});
      else if(!row.matches('button,a,input,select,textarea')){
        if(!row.hasAttribute('tabindex'))row.tabIndex=-1;
        row.focus({preventScroll:true});
      }
      row.scrollIntoView({block:'center',behavior:'instant'});
      row.classList.add('sl-found');
      setTimeout(()=>row.classList.remove('sl-found'),3200);
    }
    function paneMenu(pane){
      if(pane?.matches('.pane')){
        const group=pane.parentElement;
        const i=[...group.children].filter(n=>n.matches('.pane')).indexOf(pane);
        return group.querySelector(':scope > .cbi-tabmenu')?.children[i]?.querySelector('a[data-switch]');
      }
      const key=pane?.dataset.tab;
      if(!key)return null;
      const menu=pane.parentElement?.querySelector(':scope > .cbi-tabmenu')||pane.parentElement?.previousElementSibling;
      return [...(menu?.querySelectorAll('li[data-tab]')||[])].find(n=>n.dataset.tab===key)?.querySelector('a[href="#"]');
    }
    function reveal(row){
      const path=[];
      for(let p=row.parentElement;p&&p!==body;p=p.parentElement){
        if(p.matches('.pane,div[data-tab]'))path.unshift(p);
      }
      for(const pane of path)if(!visible(pane)){
        const a=paneMenu(pane);
        if(!visible(a)||a.closest('.cbi-tab'))return false;
        a.click();
      }
      if(!visible(row))return false;
      focusResult(row);return true;
    }
    function findField(root,entry){
      const labels=entry.labels.split('|').filter(Boolean);
      const titles=[...root.querySelectorAll('.cbi-value-title,h3,h4,legend')];
      const rows=labels.flatMap(s=>titles.filter(t=>same(s,fieldName(t))).map(rowFor));
      if(entry.option){
        const target=[...root.querySelectorAll('.cbi-value[id]')].find(n=>n.id.endsWith('-'+entry.option));
        if(target)rows.unshift(target);
      }
      return rows.find(visible)||rows[0];
    }
    // Continue a chosen jump while LuCI renders its forms. Never invoke Save, Apply or Edit.
    function jump(entry){
      cancelJump();
      if(entry.row){if(!reveal(entry.row))notify('This control is currently hidden.','warning');return}
      if(!view||(!entry.labels&&!entry.tab))return;
      let observer,timer,guide,done=false,attemptedTab=false;
      function stop(){
        done=true;observer?.disconnect();clearTimeout(timer);guide?.remove();
        window.removeEventListener('hashchange',stop);
        document.removeEventListener('keydown',escape);
        cancelJump=()=>{};
      }
      function escape(e){if(e.key==='Escape')stop()}
      cancelJump=stop;
      function hint(message){
        if(guide)return;
        guide=el('div','sl-direction');
        const note=el('div');note.setAttribute('role','status');
        note.append(el('b','',entry.name),el('span','',message));
        guide.append(glyph('search'),note,ib('x','Close search hint',stop));
        view.before(guide);
        guide.scrollIntoView({block:'nearest'});
      }
      function locate(){
        if(done)return;
        const modal=document.querySelector('#modal_overlay .modal:not(.login),.cbi-modal');
        const area=visible(modal)?modal:view;
        // After the user picks an editor, never retarget another row in the background.
        if(guide&&area===view)return;
        if(area!==view&&entry.editor&&['LAN','WAN'].includes(entry.editor)){
          const sid=area.querySelector('[data-sid]')?.dataset.sid;
          if(sid&&['wan','lan','wan6'].includes(sid)&&sid!==entry.editor.toLowerCase())return;
        }
        const target=findField(area,entry);
        if(target&&reveal(target)){stop();return}
        if(entry.tab&&!attemptedTab){
          const a=[...area.querySelectorAll('.cbi-tabmenu a[href="#"]')].find(n=>visible(n)&&same(fieldName(n),entry.tab));
          if(a){
            attemptedTab=true;
            if(!a.closest('.cbi-tab'))a.click();
            const row=findField(area,entry);
            if(row&&reveal(row)){stop();return}
            if(!entry.labels){focusResult(a.parentElement);stop();return}
          }
        }
        if(!entry.editor||guide||visible(modal))return;
        const wifi=entry.editor==='Wi-Fi';
        const edits=[...view.querySelectorAll(wifi?'.cbi-button-action[title],.cbi-button-edit':'.cbi-button-edit')].filter(n=>
          visible(n)&&!n.disabled&&(!wifi||n.title===(typeof window._==='function'?window._('Edit this network'):'Edit this network')||n.classList.contains('cbi-button-edit')));
        if(!edits.length)return;
        const id=entry.editor.toLowerCase();
        const selected=edits.filter(n=>n.closest('.cbi-section-table-row')?.id==='cbi-network-'+id);
        for(const btn of selected.length?selected:edits){
          btn.classList.add('sl-found');setTimeout(()=>btn.classList.remove('sl-found'),4500);
        }
        const who=wifi?'the Wi-Fi network':id==='rule'?'the traffic rule':id==='bridge'?'the bridge device':'the '+entry.editor+' interface';
        hint('Choose Edit on '+who+'. Look under '+entry.tab+'.');
        observer.disconnect();
        observer.observe(document.querySelector('#modal_overlay')||body,{childList:true,subtree:true});
        clearTimeout(timer);timer=setTimeout(stop,60000);
      }
      window.addEventListener('hashchange',stop);
      document.addEventListener('keydown',escape);
      observer=new MutationObserver(locate);
      observer.observe(main,{childList:true,subtree:true});
      timer=setTimeout(()=>{
        stop();
        notify('Look for '+entry.name+(entry.tab?' under '+entry.tab:'')+'. Availability depends on your configuration.','warning');
      },4000);
      locate();
    }
    function resumeJump(){
      let data;
      try{data=JSON.parse(sessionStorage.getItem(pendingKey));sessionStorage.removeItem(pendingKey)}catch{return}
      if(!data||!Number.isFinite(data.at)||!data.key||Date.now()-data.at>15000||data.at>Date.now())return;
      const entry=settingIndex().find(x=>x.guide===data.key);
      if(entry&&current()?.id===entry.it.id&&(!entry.it.child||body.dataset.page==='admin-'+entry.id.replaceAll('/','-')))jump(entry);
    }
    // Keep only IDs from the permitted guide catalog for the current tab.
    const usageKey='selah.search.frequent';
    function frequent(){
      let ids;
      try{ids=JSON.parse(sessionStorage.getItem(usageKey))}catch{}
      const allowed=new Set(settingIndex().map(i=>i.guide).filter(Boolean));
      return Array.isArray(ids)?ids.slice(0,32).filter(id=>allowed.has(id)):[];
    }
    function resultLink(entry){
      const a=entry.row?el('a','sl-link'):link(entry.it,true);
      a.classList.add('sl-search-hit');
      if(entry.guide)a.addEventListener('click',()=>{
        try{sessionStorage.setItem(usageKey,JSON.stringify([entry.guide,...frequent()].slice(0,32)))}catch{}
      });
      if(entry.row)a.href='#';
      const copy=el('span','sl-hit-copy');
      copy.append(el('span','sl-label',entry.name),el('small','',entry.path));
      a.replaceChildren(copy,glyph('chevron-right'));
      label(a,entry.name+' · '+entry.path);
      if(entry.row||entry.guide)a.classList.add('sl-setting-hit');
      if(entry.row||entry.labels||entry.tab)a.addEventListener('click',e=>{
        if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
        if(entry.row||body.dataset.page==='admin-'+entry.id.replaceAll('/','-')){
          e.preventDefault();dlg.close();jump(entry);
        }else{
          try{sessionStorage.setItem(pendingKey,JSON.stringify({key:entry.guide,at:Date.now()}))}catch{}
        }
      });
      return a;
    }

    function search(){
      if(dlg.open||body.classList.contains('modal-overlay-active'))return;
      cancelJump();open(false);
      const q=el('input','sl-query'),list=el('div','sl-matches');
      q.type='search';q.maxLength=128;q.placeholder='Find a setting, page or device';q.autocomplete='off';q.setAttribute('aria-label','Search settings');
      q.setAttribute('role','combobox');q.setAttribute('aria-expanded','true');q.setAttribute('aria-autocomplete','list');
      list.id='sl-search-results';q.setAttribute('aria-controls',list.id);list.setAttribute('role','listbox');
      const status=el('div','sl-search-status');status.setAttribute('role','status');
      const examples=el('div','sl-try');
      const local=[];
      for(const t of view?.querySelectorAll('.cbi-value-title')||[]){
        const name=fieldName(t),row=rowFor(t);
        if(!name||row.closest('.cbi-value-hidden, .hidden, [inert]'))continue;
        const tab=paneMenu(t.closest('.pane,div[data-tab]'));
        if(!visible(t)&&!visible(tab))continue;
        local.push(searchable({name,row,path:'On this page'+(tab?' › '+fieldName(tab):'')}));
      }
      const devicePage=items.find(i=>i.id==='selah/devices');
      const hint=el('span','sl-device-hint','Looking for a device? ');
      if(devicePage)hint.append(button('sl-example','Open Devices',()=>link(devicePage,true).click(),'Open Devices'));
      show('Find a setting',q,examples,hint,list,status);
      let pos=-1;
      const counts=new Map(),index=settingIndex(),suggestions=new Set();
      for(const id of frequent())counts.set(id,(counts.get(id)||0)+1);
      for(const [id,n] of [...counts].sort((a,b)=>b[1]-a[1]).slice(0,2)){
        if(n>=2)suggestions.add(index.find(i=>i.guide===id).name);
      }
      const used=suggestions.size;
      for(const i of index.filter(i=>i.guide&&i.it.id===current()?.id).slice(0,2))suggestions.add(i.name);
      for(const [route,term] of [['network/wireless','Wi-Fi password'],['network/network','WAN DNS'],['network/dhcp','Static leases'],['system/attendedsysupgrade/overview','Update firmware']]){
        if(index.some(i=>i.id===route))suggestions.add(term);
      }
      for(const term of [...suggestions].slice(0,4)){
        const chip=button('sl-example',term,()=>{q.value=term;draw();q.focus()},term);
        if(examples.childElementCount<used){
          chip.prepend(glyph('clock-3'));chip.setAttribute('aria-label',term+' (frequent)');
        }
        examples.append(chip);
      }
      function draw(){
        const devices=deviceProvider();
        list.replaceChildren();list.scrollTop=0;pos=-1;q.removeAttribute('aria-activedescendant');
        const words=compactQuery(q.value),query=words.join(' '),empty=!q.value.trim();
        examples.hidden=!empty||!examples.childElementCount;
        const groups=new Map();
        let total=0;
        const add=(group,a)=>{
          if(total>=18)return;
          if(!groups.has(group))groups.set(group,[]);
          groups.get(group).push(a);total++;
        };
        const special=(name,sub,fn,group='Settings')=>{
          const a=el('a','sl-link sp-result');a.href='#';
          a.append(el('span','sl-label',name),el('small','',sub));
          a.onclick=e=>{e.preventDefault();fn()};add(group,a);
        };
        if(empty){
          const recent=recentPages();
          if(recent.length){
            list.append(el('div','sl-kicker','Recently visited'));
            for(const it of recent)list.append(link(it,true));
          }
          list.append(el('div','sl-kicker','All pages'));
          for(const it of [...items,...children]){
            if(recent.includes(it))continue;
            const a=link(it,true);a.append(el('small','',it.group));list.append(a);
          }
        }else if(words.length){
          if(/^(?:selah |take )?(?:tour|walkthrough|tutorial|guide|onboarding|get started|getting started)$/.test(query))
            special('Take a tour','Selah',tour);
          const loginMatch=/\b(login|log in|sign in|signin|welcome)\b/.test(query)&&!/\b(password|ssh|root|account|admin|router)\b/.test(query);
          const widgetMatch=/\bwidgets?\b/.test(query);
          const designTerms='personalize personalisation personalization personalise selah customize customization customise customisation theme appearance design brand branding name sidebar logo image wallpaper background colour color colors colours accent palette style dark light mode spacing compact motion dashboard layout cards landing preferences settings widgets presets position subtitle files export import'.split(' ');
          if(loginMatch||widgetMatch||words.every(w=>designTerms.some(t=>t.startsWith(w)||closeWord(w,t)))){
            const tab=loginMatch?'Login':widgetMatch?'Widgets':/\b(layout|landing|cards?)\b/.test(query)?'Layout':
              /\b(brand|branding|logo|wallpaper|background|subtitle)\b/.test(query)?'Brand':/\b(files|import|export)\b/.test(query)?'Files':'Style';
            special(loginMatch?'Login screen':widgetMatch?'Dashboard widgets':'Personalize Selah','Selah › '+tab,()=>customize(tab));
          }
          if(openUpdates&&/^(?:(?:software |system |selah |theme )?updates?|update (?:selah|theme)|update cent(?:er|re)|check updates|upgrades?)$/.test(query))
            special('Update center','OpenWrt & Selah',openUpdates,'System actions');
          if(openUpdates&&/\b(recovery?|repair|prepare)\b/.test(query))
            special('Upgrade & recovery','Selah › Update center',()=>prepareUpgrade(currentFirmware),'System actions');
          if(openUpdates&&/\b(installation health|check installation|signing key|update feed)\b/.test(query))
            special('Installation health','Selah › Update center',()=>installationHealth(currentFirmware),'System actions');
          const typed=q.value.trim().toLowerCase(),hex=typed.replace(/[:.\s-]/g,'');
          const hits=devices.filter(d=>d.names.some(n=>n&&n.toLowerCase().includes(typed))||
            (/^[\da-f]{4,12}$/.test(hex)&&d.mac.replaceAll(':','').toLowerCase().includes(hex)));
          const addDevices=()=>{
            for(const d of hits.slice(0,8)){
              const a=el('a','sl-link sl-search-hit sl-device-hit'),copy=el('span','sl-hit-copy');
              a.href='#';a.onclick=e=>{e.preventDefault();d.open()};
              copy.append(el('span','sl-label',d.name),el('small','',[d.ip,d.mac,d.network].filter(Boolean).join(' · ')));
              a.append(copy,glyph('chevron-right'));add('Devices',a);
            }
          };
          const first=hits.some(d=>d.names.some(n=>n?.toLowerCase()===typed))||/^[\d.:]/.test(typed);
          if(first)addDevices();
          const matches=[...local,...settingIndex()].map(item=>({item,score:rank(item,words)})).filter(x=>x.score>=0).sort((a,b)=>b.score-a.score);
          const seen=new Set(),exact=matches[0]?.score>=1000&&words.length>1;
          for(const {item,score} of matches){
            if(exact&&score<1000)break;
            if(seen.has(item.normal)&&!item.row&&local.some(l=>l.normal===item.normal))continue;
            const key=item.normal+'|'+item.path;
            if(seen.has(key))continue;
            seen.add(item.normal);seen.add(key);
            const action=/^system\/(reboot|flash|attendedsysupgrade|package-manager)(\/|$)|^network\/diagnostics$/.test(item.id);
            add(action?'System actions':item.guide||item.row?'Settings':'Pages',resultLink(item));
            if(total>=18)break;
          }
          if(!first)addDevices();
          for(const [title,rows] of groups){
            const heading=el('div','sl-kicker',title);
            heading.setAttribute('role','presentation');list.append(heading,...rows);
          }
        }
        const links=list.querySelectorAll('a');
        links.forEach((a,i)=>{a.id='sl-result-'+i;a.setAttribute('role','option')});
        if(!links.length){
          const msg=el('p','sl-explain','No matches. Try a shorter phrase or search from the page containing the field.');
          list.append(msg);
        }
        hint.hidden=!!links.length||!devicePage||!!devices.length;
        if(empty)status.textContent=devices.length?'Search settings, pages and devices by name, IP or MAC.':'Search available pages, tabs and settings.';
        else status.textContent=links.length?(links.length===18?'Top 18':links.length)+' result'+(links.length===1?'':'s')+' · ↑ ↓ to select · Enter to open':'No matches';
        // Enter opens the first suggestion. ArrowDown starts at the first result.
      }
      function select(i){
        const links=list.querySelectorAll('a');
        links[pos]?.classList.remove('sl-selected');links[pos]?.removeAttribute('aria-selected');
        pos=i;links[i].classList.add('sl-selected');links[i].setAttribute('aria-selected','true');
        q.setAttribute('aria-activedescendant',links[i].id);links[i].scrollIntoView({block:'nearest'});
      }
      refreshSearch=()=>{if(q.isConnected)draw()};
      dlg.addEventListener('close',()=>refreshSearch=null,{once:true});
      q.oninput=draw;
      q.onkeydown=ev=>{
        if(ev.isComposing)return;
        const links=list.querySelectorAll('a');
        if(!links.length)return;
        if(ev.key==='Enter'){ev.preventDefault();links[Math.max(pos,0)].click();return}
        if(!['ArrowUp','ArrowDown'].includes(ev.key))return;
        ev.preventDefault();
        select(ev.key==='ArrowDown'?(pos+1)%links.length:(pos<=0?links.length-1:pos-1));
      };
      draw();q.focus();
    }
