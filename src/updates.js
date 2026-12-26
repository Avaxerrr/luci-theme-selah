const selahVersion='__SELAH_VERSION__';
    // v1 reads only the numeric major. Newer clients compare each component.
    function newerRelease(data){
      const major=data.version;
      if(!Number.isSafeInteger(major)||major<1||major>999999||data.series!=='25.12')throw Error();
      const release=data.release===undefined?String(major):data.release;
      if(typeof release!=='string'||!/^[1-9][0-9]{0,5}(?:\.(?:0|[1-9][0-9]{0,5})){0,2}$/.test(release))throw Error();
      const next=release.split('.').map(Number),current=selahVersion.split('.').map(Number);
      if(next[0]!==major)throw Error();
      for(let i=0;i<3;i++){
        const delta=(next[i]||0)-(current[i]||0);
        if(delta)return delta>0?release:null;
      }
      return null;
    }
    const repository='https://github.com/Avaxerrr/luci-theme-selah';
    const manifest='https://avaxerrr.github.io/luci-theme-selah/latest.json';
    const external=(name,url)=>{
      const a=el('a','sl-project-link',name);
      a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;
    };
    function projectLinks(){
      const links=el('div','sl-projects');
      links.append(external('@Avaxerrr','https://github.com/Avaxerrr'),external('GitHub',repository),external('Report an issue',repository+'/issues/new'));
      return links;
    }
    const autoKey='selah.updates.enabled',lastKey='selah.updates.last';
    function readSetting(k){try{return localStorage.getItem(k)}catch{return null}}
    function remember(k,v){try{localStorage.setItem(k,v);return true}catch{return false}}
    const http=source&&location.protocol==='http:';
    const themePackage='luci-theme-selah';
    const softwareMenu=items.find(i=>i.id==='system/package-manager');
    function reviewURL(){
      if(!source||!softwareMenu)return;
      const url=new URL(softwareMenu.a.href,location.href);
      if(url.origin!==location.origin||!url.pathname.endsWith('/admin/system/package-manager'))return;
      url.searchParams.set('query',themePackage);
      url.hash='selah-review';
      return url.href;
    }
    let updateBadge,updateStatus,checking=false,available=false;
    let message=source?'Check GitHub Pages for a new release.':'Updates are disabled in this offline preview.';
    function paintUpdate(){
      if(updateBadge)updateBadge.hidden=!available;
      if(!updateStatus)return;
      const {description,check,actions,panel}=updateStatus;
      panel.classList.toggle('sl-has-update',available);
      description.textContent=message;
      check.disabled=checking||!source;
      check.textContent=checking?'Checking…':available?'Check again':'Check for updates';
      actions.hidden=!available;
    }
    async function checkRelease(firmware){
      if(!source||checking)return;
      checking=true;available=false;message='Checking GitHub Pages…';paintUpdate();
      remember(lastKey,String(Date.now()));
      const controller=new AbortController();
      const timer=setTimeout(()=>controller.abort(),8000);
      try{
        const r=await fetch(manifest,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'error',signal:controller.signal});
        if(!r.ok||Number(r.headers.get('content-length'))>1024)throw Error();
        const data=await r.json();
        const newer=newerRelease(data);
        if(!/^25\.12(?:\.|$)/.test(firmware))message='Compatibility unconfirmed. Review the release notes before installing.';
        else if(newer){
          available=true;
          message='Selah v'+newer+' is available.';
        }else message='No newer release found for OpenWrt 25.12.';
      }catch{message='Could not check for updates. Try again or view releases.'}
      finally{clearTimeout(timer);checking=false;paintUpdate()}
    }
    // RECOVERY
    function updateCenter(firmware){
      const system=el('section','sl-system-update'),theme=el('section','sl-theme-update');
      const title=(icon,name,version)=>{
        const h=el('h4','sl-version');
        h.append(glyph(icon),el('span','',name),el('small','',version));return h;
      };
      const upgrade=items.find(i=>i.id==='system/attendedsysupgrade');
      const offer=main.querySelector('.sl-upgrade:not([hidden])');
      const next=offer?.querySelector('table')?.rows[1]?.cells[2]?.textContent.trim();
      system.append(title('router','OpenWrt firmware',firmware));
      system.append(el('p','',!upgrade?'Attended Sysupgrade is unavailable in this menu.':
        next?'Version '+next+' is available. Back up your settings before upgrading.':
          'Check for firmware updates in Attended Sysupgrade.'));
      if(upgrade){
        const line=el('div','sl-check-row'),review=link(upgrade,true);
        review.className='sl-project-link';review.replaceChildren(el('span','',next?'Review firmware update':'Open Attended Sysupgrade'),glyph('arrow-right'));
        line.append(review);
        const notes=offer?.querySelector('a.sl-up-notes');
        if(notes)line.append(external('Release notes',notes.href));
        system.append(line);
      }
      system.append(prepareButton(firmware));
      theme.append(title('palette','Selah theme','v'+selahVersion),updatePanel(firmware),healthButton(firmware));
      show('Update center',system,theme,el('small','sl-note','Checking for updates does not install anything.'));
    }
    function initUpdates(row,about,firmware){
      openUpdates=()=>updateCenter(firmware);
      initRecovery(firmware);
      const center=button('sl-center','Update center',openUpdates);
      center.append(glyph('cloud-download'),el('span','','Updates'));
      about.before(center);
      if(http){
        const warning=button('sl-insecure','Unencrypted HTTP connection',()=>about.click());
        warning.append(glyph('triangle-alert'),el('span','','HTTP'));about.before(warning);
      }
      updateBadge=el('span','sl-release-dot');updateBadge.hidden=true;
      updateBadge.title='Selah update available';center.append(updateBadge);
      if(source&&readSetting(autoKey)==='yes'&&Date.now()-Number(readSetting(lastKey)||0)>=86400000)checkRelease(firmware);
    }
    function updatePanel(firmware){
      const panel=el('div','sl-update');
      if(http){
        const warning=el('p','sl-connection');
        warning.append(glyph('triangle-alert'),el('span','','Unencrypted HTTP session. Use trusted HTTPS when available.'));
        panel.append(warning);
      }
      const description=el('p','sl-check-result');description.setAttribute('role','status');
      const check=button('sl-check','Check for Selah updates',()=>checkRelease(firmware));
      const line=el('div','sl-check-row');
      line.append(check,external('Release notes',repository+'/releases'));
      const actions=el('div','sl-offer'),url=reviewURL();
      if(url){
        const review=el('a','sl-review');
        review.href=url;
        review.append(glyph('download'),el('span','','Review Selah update'),glyph('arrow-right'));
        actions.append(review,el('small','','Opens the Selah package in Software. You confirm the upgrade there.'));
      }else actions.append(el('small','','Software is unavailable in this menu. See the signed ZIP instructions.'));
      line.append(external('Update guide',repository+'#updates'));
      const opt=el('label','sl-check-opt'),toggle=el('input');toggle.type='checkbox';
      toggle.disabled=!source;toggle.checked=!!source&&readSetting(autoKey)==='yes';
      opt.append(toggle,el('span','','Check daily in this browser'));
      toggle.addEventListener('change',()=>{
        if(!remember(autoKey,toggle.checked?'yes':'no')){
          toggle.checked=false;message='Browser storage is unavailable.';paintUpdate();return;
        }
        if(toggle.checked)checkRelease(firmware);
      });
      panel.append(description,actions,line,opt);
      updateStatus={description,check,actions,panel};paintUpdate();
      return panel;
    }
    // LuCI owns the package query, version comparison, permissions and confirmation.
    // Opening this link can only change the visible tab. Commands need a user click.
    if(view&&reviewURL()&&current()===softwareMenu&&location.hash==='#selah-review'&&
       new URLSearchParams(location.search).get('query')===themePackage){
      const card=el('section','sl-package-review'),copy=el('div','sl-package-copy');
      const title=el('b','','Selah theme'),detail=el('span');
      copy.append(title,detail);copy.setAttribute('role','status');
      const action=button('sl-review','Review Selah update',()=>{
        const target=control();
        if(target&&target===shown&&enabled(target))target.click();
      });
      const guide=external('Update guide',repository+'#updates');
      card.append(glyph('palette'),copy,action,guide);
      const filter=()=>view.querySelector('input[name="filter"]');
      const tab=()=>view.querySelector('.cbi-tabmenu.mode li[data-mode="updates"]');
      const upgrade=()=>view.querySelector('#packages [data-package="luci-theme-selah"][data-action="upgrade"]');
      const valid=()=>filter()?.value===themePackage&&tab()?.classList.contains('cbi-tab');
      const control=()=>valid()&&(upgrade()||view.querySelector('button[data-command="update"]'));
      const enabled=n=>window.L?.hasViewPermission?.()!==false&&!n.matches(':disabled,[disabled],[aria-disabled="true"],.disabled');
      let shown,started=false,attempted=false,verification;
      async function confirmVersion(request){
        try{
          const pkg=(await installedPackages())[themePackage];
          if(typeof pkg!=='string')return;
          const release=pkg.replace(/-r\d+$/,'');
          const next=newerRelease({series:'25.12',version:Number(release.split('.')[0]),release});
          request.title=next?'Selah v'+next+' installed':'Check the installed version';
          request.detail=next?'Reload LuCI to use the new theme.':
            'The router reports '+pkg+'. Refresh the software lists or check installation health.';
          if(verification===request)sync();
        }catch{/* Retain the manual check when package access is unavailable. */}
      }
      function sync(){
        const table=view.querySelector('#packages');
        if(!table||!tab()||!filter()||filter().value!==themePackage){card.hidden=true;return}
        if(!started){
          started=true;
          if(!valid())tab().querySelector('a[href="#"]')?.click();
        }
        if(!valid()||table.querySelector('.spinning')){card.hidden=true;return}
        if(!card.isConnected)view.before(card);
        card.hidden=false;
        const row=upgrade();
        shown=control();
        const done=attempted&&!row;
        title.textContent=done?'Check the installed version':row?'Selah theme update':'Refresh the software lists';
        detail.textContent=done?'Selah is no longer listed under Updates. Reload LuCI and check the version in the footer.':
          row&&attempted?'Selah is still listed. If APK reported OK without an upgrade, see the feed repair steps in the update guide.':
          row?'Review luci-theme-selah in LuCI. Leave file overwriting off.':
          'No newer Selah package is listed. Refresh the lists, then dismiss the result. For ZIP installs, use the update guide.';
        if(!done)verification=null;
        else if(!verification){
          verification={};
          confirmVersion(verification);
        }else if(verification.title){
          title.textContent=verification.title;
          detail.textContent=verification.detail;
        }
        if(!shown||!enabled(shown))detail.textContent='Package controls are unavailable. Check your account permissions.';
        action.hidden=done||!shown||!enabled(shown);
        action.textContent=row?'Upgrade…':'Update lists…';
        label(action,row?'Review Selah upgrade in LuCI':'Refresh software lists');
        if(done&&!card.querySelector('a.sl-reload')){
          const reload=el('a','sl-review sl-reload','Reload LuCI');
          reload.href=softwareMenu.a.href;action.after(reload);
        }
        const reload=card.querySelector('a.sl-reload');
        if(reload)reload.hidden=!done;
      }
      // A no-op from APK must not be presented as success.
      view.addEventListener('click',e=>{
        if(e.target===upgrade()&&valid())attempted=true;
        else if(e.target.closest('.cbi-tabmenu.mode'))attempted=false;
      },true);
      view.addEventListener('input',e=>{if(e.target===filter())card.hidden=true});
      new MutationObserver(sync).observe(view,{childList:true,subtree:true});
      sync();
    }
