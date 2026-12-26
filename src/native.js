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
        const notes=first.querySelector('a[href^="https://openwrt.org/releases/"]');
        const title=el('a','sl-up-link');
        title.href=update.getAttribute('href');
        const desc=el('span','sl-up-desc');
        desc.append(el('strong','',clean(heading)),el('span','sl-up-version','OpenWrt '+clean(cells[1])+' → '+clean(cells[2])));
        title.append(glyph('cloud-download'),desc);
        title.title=clean(update);
        const content=el('div','sl-up-content');
        content.hidden=true;
        const toggle=el('button','sl-up-title');
        toggle.type='button';
        toggle.setAttribute('aria-expanded','false');
        const caption=el('span','','View details');
        toggle.append(caption,glyph('chevron-right'));
        toggle.onclick=()=>{
          content.hidden=!content.hidden;
          toggle.setAttribute('aria-expanded',String(!content.hidden));
          caption.textContent=content.hidden?'View details':'Hide details';
        };
        // Reuse LuCI's destinations and native controls, including the timed dismissal.
        const links=update.parentElement;
        const plainLinks=links.tagName==='P'&&[...links.children].every(n=>n===update||n===notes);
        update.title=clean(update);
        update.classList.add('sl-up-review');
        update.replaceChildren(el('span','','Review firmware update'),glyph('arrow-right'));
        if(notes){
          notes.classList.add('sl-up-notes');
          notes.textContent=tr('Release notes');
        }
        if(plainLinks)links.remove();
        for(const node of [...first.childNodes])if(node!==heading&&node!==update&&node!==notes)content.append(node);
        table.after(el('p','sl-up-hint','Before upgrading, switch to Bootstrap and keep the signed Selah ZIP. You may need to reinstall the theme afterward.'));
        heading.hidden=true;
        first.append(title,update);
        if(notes)first.append(notes);
        first.append(toggle,content);
        const preference=content.querySelector(':scope > div.btn');
        if(preference&&!preference.hasAttribute('tabindex')){
          preference.tabIndex=0;preference.setAttribute('role','button');
          preference.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)preference.click()}});
        }
        if(msg.style.display==='flex')msg.style.removeProperty('display');
        msg.classList.add('sl-upgrade');
      }
      // Keep LuCI's diagnostic text, links and dismissal behavior intact.
      const explanations=[
        [/permission denied|access denied|not authorized|forbidden/i,'Check that your account has permission for this action.'],
        [/timed? out|timeout|networkerror|failed to fetch|network request failed/i,'The router did not respond. Check your connection and review the current state before retrying.'],
        [/no space left|insufficient (disk )?space/i,'The router is running low on storage. Review installed packages before trying again.'],
        [/address already in use|port .*already in use/i,'Another service may already use this address or port. Check for a conflict.'],
        [/invalid (?:ip[v46]? )?address|valid ipv[46] address/i,'Check the address format and whether this field requires IPv4 or IPv6.'],
        [/unsatisfiable constraints|unable to select packages|cannot satisfy dependencies/i,'Check that your software lists and packages match the installed OpenWrt version.']
      ];
      function explain(node){
        if(!node.matches('.alert-message.error,.alert-message.danger,.alert-message.warning,.alert-message.alert-danger')||node.querySelector('.sl-error-help'))return;
        if(/(?:missing|no such package|unable to select packages)/i.test(clean(node))&&clean(node).includes(themePackage)){
          node.append(el('div','sl-error-help','The builder cannot include Selah. In Attended Sysupgrade, enable Advanced mode and remove only luci-theme-selah from the image request. Keep Bootstrap.'));
          return;
        }
        const match=explanations.find(([pattern])=>pattern.test(clean(node)));
        const content=node.querySelector(':scope > div:first-child:has(+ div .btn)')||node;
        if(match)content.append(el('div','sl-error-help',match[1]));
      }
      function notices(){
        for(const msg of main.querySelectorAll(':scope > .alert-message'))explain(msg);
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
        const pending=button('sl-pending','Review unsaved changes',()=>{
          indicators.querySelector('[data-indicator="uci-changes"][data-clickable]')?.click();
        });
        const summary=el('span');
        pending.append(glyph('circle-alert'),summary,el('b','','Review'),glyph('chevron-right'));
        pending.hidden=true;toolbar.after(pending);
        const bound=new WeakSet();
        const mark=()=>{
          const changes=indicators.querySelector('[data-indicator="uci-changes"][data-clickable]');
          pending.hidden=!changes||changes.hidden||changes.dataset.style==='inactive';
          if(!pending.hidden){
            const text=clean(changes);
            if(summary.textContent!==text){
              summary.textContent=text;label(pending,text+' · Review');
            }
            if(!bound.has(changes)){
              bound.add(changes);changes.tabIndex=0;changes.setAttribute('role','button');
              changes.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)changes.click()}});
            }
          }
          const poll=indicators.querySelector('[data-indicator="poll-status"]');
          if(!poll||!poll.hasAttribute('data-clickable')||poll.firstChild?.nodeType!==3)return;
          const paused=poll.dataset.style==='inactive';
          const caption=paused?'Paused':'Live updates';
          if(poll.firstChild.data!==caption)poll.firstChild.data=caption;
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
        new MutationObserver(mark).observe(indicators,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['data-style','hidden','data-clickable']});mark();
      }
    })();
