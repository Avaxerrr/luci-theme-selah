    const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
    const toast=el('div','sl-toast');
    toast.hidden=true;toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');
    let expire;
    function notify(message,type='success'){
      clearTimeout(expire);
      toast.dataset.kind=type;
      toast.replaceChildren(glyph(type==='error'?'circle-alert':type==='warning'?'triangle-alert':'circle-check'),el('span','',message));
      toast.hidden=false;expire=setTimeout(()=>toast.hidden=true,3600);
    }
    const trail=el('nav','sl-trail');trail.setAttribute('aria-label','Breadcrumb');
    // Session history only contains known menu IDs. Recheck visibility on every page.
    const recentKey='selah.v1.recent';
    let visited=[];
    try{
      const ids=JSON.parse(sessionStorage.getItem(recentKey));
      if(Array.isArray(ids))visited=ids.filter(id=>items.some(it=>it.id===id&&id));
    }catch{}
    function recentPages(){
      return visited.map(id=>items.find(i=>i.id===id)).filter(i=>i&&i!==current()).slice(0,5);
    }
    function updateTrail(active){
      trail.replaceChildren();
      if(!active?.id||body.classList.contains('modal-overlay-active'))return;
      visited=[active.id,...visited.filter(id=>id!==active.id)].slice(0,6);
      try{sessionStorage.setItem(recentKey,JSON.stringify(visited))}catch{}
      const detailed=overview&&active===overview&&subpage()==='detail';
      if(active===overview&&!detailed)return;
      const crumb=(name,href,home=false)=>{
        const node=el(href?'a':'span',home?'sl-home':'',name);
        if(href)node.href=href;
        if(home)node.prepend(glyph('house'));
        if(trail.childNodes.length){
          const step=el('span','sl-step');
          step.append(glyph('chevron-right'),node);trail.append(step);
        }else trail.append(node);
        return node;
      };
      if(overview)crumb('Home',subURL('home'),true);
      const tab=children.find(c=>c.id===active.id&&route(c.a).replaceAll('/','-')===body.dataset.page);
      // An Overview tab is the section's landing page, not a second destination.
      const nested=tab&&tab.name!==active.name&&!route(tab.a).endsWith('/overview');
      const leaf=detailed?'Detailed view':nested?tab.name:active.name;
      if(!active.virtual&&!detailed&&active.group!==active.name&&active.group!==leaf)crumb(active.group);
      if(nested)crumb(active.name,active.a.getAttribute('href'));
      crumb(leaf).setAttribute('aria-current','page');
    }
    const tips={
      'network/wireless':{
        'Channel':'Auto lets the radio choose. Manual selection fixes the primary channel.',
        'Width':'Wider channels can raise peak speeds. Narrower channels share crowded spectrum more easily.',
        'Country code':'Choose the country where this radio operates. This controls permitted channels and power.',
        'SSID':'The network name that nearby devices see. Changing it may require reconnecting clients.',
        'WMM mode':'Prioritizes time-sensitive traffic such as voice and video on Wi-Fi.',
        'Isolate clients':'Prevents clients on this access point from talking directly to one another.',
        'Transmit Power':'Higher power increases reach from the router. Client devices still need to transmit back.',
        'Encryption':'Use a mode supported by the devices that need this network.'
      },
      'system/system':{
        'Hostname':'This name identifies the router on the local network.',
        'Timezone':'Used for scheduled tasks and timestamps in system logs.',
        'Design':'Choose Bootstrap here to return to the original interface.',
        'Enable NTP client':'Synchronizes the router clock with time servers.'
      },
      'network/network':{
        'Protocol':'Select the addressing method required by the upstream network.',
        'IPv4 address':'Changing the LAN address also changes how you reach this page.',
        'Override MTU':'Leave this empty to use the default packet size for the link.',
        'IPv6 assignment length':'Controls the size of the IPv6 prefix assigned to this network.',
        'Packet Steering':'Distributes network processing across CPU cores.',
        'MTU':'Largest IP packet the link carries before fragmentation.'
      },
      'network/firewall':{
        'Input':'Traffic addressed to the router itself.',
        'Output':'Traffic originating on the router.',
        'Forward':'Traffic routed between networks or zones.'
      },
      'network/dhcp':{
        'Authoritative':'Use this when the router is the primary DHCP server on this network.',
        'Lease time':'How long a client can keep its address before a renewal is required.',
        'Local domain':'The suffix used for local hostnames.',
        'DNS cache size':'The number of DNS entries the resolver can keep in memory.',
        'Lease file':'Where the DHCP server keeps current address assignments.'
      },
      'network/dns':{
        'Local domain':'The suffix used for local hostnames.',
        'DNS cache size':'The number of DNS entries the resolver can keep in memory.'
      },
      'network/diagnostics':{'Address':'Use an IP address to test routing or a hostname to include DNS resolution.'}
    };
    let noteSequence=0;
    function attachGuide(container){
      // Annotate existing controls without moving them or changing their values.
      function apply(){
        if(document.hidden)return;
        for(const table of container.querySelectorAll('table.nft-rules')){
          const headings=[...table.querySelectorAll('tr.table-titles th')].map(n=>n.textContent.trim());
          if(headings.length===2)for(const row of table.rows){
            if(row.cells.length===2&&!row.classList.contains('table-titles'))
              for(const cell of row.cells)if(!cell.dataset.title)cell.dataset.title=headings[cell.cellIndex];
          }
        }
        const guide=tips[current()?.id];
        if(guide)for(const title of container.querySelectorAll('.cbi-value-title')){
          const row=title.closest('.cbi-value'),field=row?.querySelector('.cbi-value-field');
          const name=title.textContent.trim().replace(/:$/,'');
          if(!field||!Object.hasOwn(guide,name)||row.querySelector('.sl-field-note,.sl-definition'))continue;
          if(row.querySelector('.cbi-value-description')||/MTU|WMM|Steering|IPv6|DNS cache|Isolate clients|Transmit Power/.test(name)){
            const help=el('details','sl-definition'),toggle=el('summary');
            toggle.append(glyph('info'),el('span','','About '+name));
            help.append(toggle,el('div','sl-field-note',guide[name]));field.append(help);
            continue;
          }
          const target=field.querySelector('input:not([type=hidden]),select,textarea');
          if(!target)continue;
          const note=el('div','sl-field-note',guide[name]);
          note.id='sl-field-note-'+(++noteSequence);
          target.setAttribute('aria-describedby',[target.getAttribute('aria-describedby'),note.id].filter(Boolean).join(' '));
          field.append(note);
        }
        for(const t of container.querySelectorAll('table.table')){
          if(t.querySelector('tr')?.children.length<4)continue;
          t.classList.add('sl-scroll-table');
          if(!t.hasAttribute('tabindex'))t.tabIndex=0;
          if(!t.hasAttribute('aria-label')&&!t.hasAttribute('aria-labelledby')){
            const heading=t.closest('.cbi-section')?.querySelector('h3')?.firstChild?.textContent?.trim();
            if(heading)t.setAttribute('aria-label',heading);
          }
        }
      }
      let scheduled=false;
      const queue=()=>{
        if(scheduled||document.hidden)return;
        scheduled=true;requestAnimationFrame(()=>{scheduled=false;apply()});
      };
      const observer=new MutationObserver(records=>{
        if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&
          (n.matches('.cbi-value,.cbi-value-field,table.table')||n.querySelector('.cbi-value,table.table')))))queue();
      });
      observer.observe(container,{subtree:true,childList:true});
      document.addEventListener('visibilitychange',queue);queue();
    }
