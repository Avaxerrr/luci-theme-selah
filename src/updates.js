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
    let updateBadge,updateStatus,checking=false,available=false;
    let message=source?'Check GitHub Pages for a new release.':'Updates are disabled in this offline preview.';
    function paintUpdate(){
      if(updateBadge)updateBadge.hidden=!available;
      if(!updateStatus)return;
      const {description,check,actions}=updateStatus;
      description.textContent=message;
      check.disabled=checking||!source;
      check.textContent=checking?'Checking…':'Check for updates';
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
          message='Selah v'+newer+' is available. Refresh the software lists and review luci-theme-selah before upgrading.';
        }else message='No newer release found for OpenWrt 25.12.';
      }catch{message='Could not check for updates. Try again or view releases.'}
      finally{clearTimeout(timer);checking=false;paintUpdate()}
    }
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
      theme.append(title('palette','Selah theme','v'+selahVersion),updatePanel(firmware));
      show('Update center',system,theme,el('small','sl-note','Checking for updates does not install anything.'));
    }
    function initUpdates(row,about,firmware){
      openUpdates=()=>updateCenter(firmware);
      const center=button('sl-center','Update center',openUpdates);
      center.append(glyph('cloud-download'),el('span','','Updates'));
      about.before(center);
      if(http){
        const warning=button('sl-insecure','Unencrypted HTTP connection',()=>about.click());
        warning.append(glyph('triangle-alert'),el('span','','HTTP'));about.before(warning);
      }
      updateBadge=el('span','sl-release-dot');updateBadge.hidden=true;
      updateBadge.title='Selah update available';about.append(updateBadge);
      if(source&&readSetting(autoKey)==='yes'&&Date.now()-Number(readSetting(lastKey)||0)>=86400000)checkRelease(firmware);
    }
    function updatePanel(firmware){
      const panel=el('div','sl-update');
      if(http)panel.append(el('p','sl-connection','This admin session uses unencrypted HTTP. Use a trusted HTTPS address when available.'));
      const description=el('p','sl-check-result');description.setAttribute('role','status');
      const check=button('sl-check','Check for Selah updates',()=>checkRelease(firmware));
      const line=el('div','sl-check-row');
      line.append(check,external('Release notes',repository+'/releases'));
      const actions=el('div','sl-check-row');
      const software=items.find(i=>i.id==='system/package-manager');
      if(software&&source){
        const link=el('a','sl-project-link','Open Software');
        link.href=software.a.href;actions.append(link);
      }
      actions.append(external('Update guide',repository+'#updates'));
      const opt=el('label','sl-check-opt'),toggle=el('input');toggle.type='checkbox';
      toggle.disabled=!source;toggle.checked=!!source&&readSetting(autoKey)==='yes';
      opt.append(toggle,el('span','','Check daily in this browser'));
      toggle.addEventListener('change',()=>{
        if(!remember(autoKey,toggle.checked?'yes':'no')){
          toggle.checked=false;message='Browser storage is unavailable.';paintUpdate();return;
        }
        if(toggle.checked)checkRelease(firmware);
      });
      panel.append(description,line,actions,opt);
      updateStatus={description,check,actions};paintUpdate();
      return panel;
    }
