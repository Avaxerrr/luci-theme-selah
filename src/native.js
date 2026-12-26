    // Work with the existing LuCI elements so their listeners and permissions remain intact.
    (function adaptNative(){
      const tr=s=>typeof window._==='function'?window._(s):s;
      const clean=n=>n?.textContent.trim()||'';
      function titles(){
        const active=current();
        for(const h of main.querySelectorAll(':scope > h2,#view > h2,#view > .cbi-map > h2')){
          const status=overview&&(active===overview||active?.virtual)&&clean(h)===overview.group;
          const same=clean(h)===active?.name;
          h.classList.toggle('sl-duplicate',!!active&&!h.childElementCount&&(same||status));
        }
      }
      function firmware(msg){
        if(msg.classList.contains('sl-upgrade'))return;
        const first=msg.firstElementChild;
        const heading=first?.querySelector(':scope > h4');
        const table=first?.querySelector(':scope > table');
        const update=first?.querySelector('a[href$="/admin/system/attendedsysupgrade"]');
        const cells=table?.rows[1]?.cells;
        if(!heading||clean(heading)!==tr('New Firmware Available')||!cells||cells.length!==3||!update)return;
        const details=el('details','sl-up-details');
        const summary=el('summary','sl-up-title');
        const desc=el('span','sl-up-desc');
        const text=el('span','sl-up-version',' OpenWrt '+clean(cells[1])+' → '+clean(cells[2])+' ');
        desc.append(el('strong','',clean(heading)),text);
        const toggle=el('span','sl-up-toggle','View details');
        summary.append(glyph('cloud-download'),desc,toggle,glyph('chevron-right'));
        details.append(summary);
        const content=el('div','sl-up-content');
        // Preserve the native links, alert preference control, timer and Dismiss handler.
        for(const node of [...first.childNodes])if(node!==heading)content.append(node);
        details.append(content);
        details.addEventListener('toggle',()=>toggle.textContent=details.open?'Hide details':'View details');
        first.append(details);heading.hidden=true;
        const preference=content.querySelector(':scope > div.btn');
        if(preference&&!preference.hasAttribute('tabindex')){
          preference.tabIndex=0;preference.setAttribute('role','button');
          preference.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)preference.click()}});
        }
        msg.classList.add('sl-upgrade');
      }
      function notices(){
        for(const banner of main.querySelectorAll(':scope > .alert-message.notice'))firmware(banner);
      }
      new MutationObserver(notices).observe(main,{childList:true});
      notices();
      if(view){
        new MutationObserver(titles).observe(view,{childList:true});
        titles();window.addEventListener('hashchange',titles);
      }
      const footer=document.querySelector('footer > span');
      if(footer&&footer.querySelectorAll('a').length===2){
        const [luci,firmware]=footer.querySelectorAll('a');
        const version=clean(firmware).match(/^OpenWrt\s+([^\s(]+)(?:\s+\(([^)]+)\))?/);
        if(version){
          const row=el('div','sl-build'),about=button('sl-about','About Selah',openAbout);
          about.append(glyph('info'),el('span','','About'));
          row.append(el('b','','Selah v'+selahVersion),el('span','sl-sep','·'),el('span','sl-powered','Powered by OpenWrt'),about);
          footer.before(row);footer.hidden=true;
          initUpdates(row,about,version[1]);
          async function openAbout(){
            const info=el('div','sl-about-info');
            const display=(name,value)=>{
              const line=el('div','sl-spec'),detail=el('b','',value||'Unavailable');
              line.append(el('span','',name),detail);info.append(line);return detail;
            };
            const intro=el('div','sl-about-intro');
            intro.append(el('span','sl-about-logo'),el('b','','Selah v'+selahVersion),el('span','','Theme for OpenWrt'));
            const model=display('Router model',routerModel||'Loading…');
            display('OpenWrt',version[1]);display('Firmware revision',version[2]);
            display('LuCI version',clean(luci).match(/\(([^()]+)\)\s*$/)?.[1]||clean(luci));
            const credits=el('details','sl-credits');
            credits.append(el('summary','','Credits and licenses'));
            const original=footer.cloneNode(true);original.hidden=false;
            const licenses=el('a','sl-licenses','View licenses');
            licenses.href=source?new URL('LICENSES.txt',source).href:'NOTICE.txt';
            licenses.target='_blank';licenses.rel='noopener noreferrer';
            credits.append(original,el('p','','Bootstrap theme by LuCI contributors. Icons by Lucide and Feather. Manrope by the Manrope Project Authors.'),licenses);
            show('About Selah',intro,projectLinks(),updatePanel(version[1]),info,tourButton(),credits);
            if(!routerModel&&overview){
              try{
                const rpc=await window.L.require('rpc');
                const board=await rpc.declare({object:'system',method:'board',expect:{'':{}}})();
                if(board?.model)routerModel=board.model;
              }catch{}
            }
            model.textContent=routerModel||'Unavailable';
          }
        }
      }
      const indicators=header.querySelector('#indicators');
      if(indicators){
        const bound=new WeakSet();
        const mark=()=>{
          const poll=indicators.querySelector('[data-indicator="poll-status"]');
          if(!poll||!poll.hasAttribute('data-clickable')||poll.firstChild?.nodeType!==3)return;
          const paused=poll.dataset.style==='inactive';
          poll.firstChild.data=paused?'Paused':'Live updates';
          label(poll,paused?'Resume live updates':'Pause live updates');
          poll.setAttribute('role','button');poll.tabIndex=0;
          if(!poll.querySelector('.sl-poll-action')){
            const icon=el('span','sl-icon sl-poll-action');
            icon.setAttribute('aria-hidden','true');poll.append(icon);
          }
          if(!bound.has(poll)){
            bound.add(poll);
            poll.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)poll.click()}});
          }
        };
        new MutationObserver(mark).observe(indicators,{childList:true,subtree:true,attributes:true,attributeFilter:['data-style']});mark();
      }
    })();
