    // Only follow routes in this session's LuCI menu. Never change the package request.
    const kitURL=repository+'/releases/download/v'+selahVersion+'/Selah-v'+selahVersion+'.zip';
    const feedURL='https://avaxerrr.github.io/luci-theme-selah/apk/packages.adb';
    const trustedKey=__SELAH_PUBLIC_KEY__;
    let currentFirmware='';
    const supports=fw=>/^25\.12(?:\.|$)/.test(fw);
    function quick(icon,text,fn){
      const b=button('sr-action',text,fn);
      b.append(glyph(icon),el('span','',text));
      return b;
    }
    function prepareButton(fw){
      return quick('archive-restore','Prepare for upgrade',()=>prepareUpgrade(fw));
    }
    function healthButton(fw){
      return quick('shield-check','Check installation',()=>installationHealth(fw));
    }
    function recoveryLink(id,text){
      const item=items.find(i=>i.id===id);
      if(!item)return;
      const a=link(item,true);a.className='sl-project-link';
      a.replaceChildren(el('span','',text),glyph('arrow-right'));return a;
    }
    function initRecovery(fw){
      currentFirmware=fw;
      const bar=el('aside','sr-reminder');
      const copy=el('div');
      copy.append(el('b','','Keep a copy of Selah'),el('span','','Keeping settings may leave the theme name without its files.'));
      bar.append(glyph('archive-restore'),copy,prepareButton(fw));
      function place(){
        const id=current()?.id;
        if(view&&(id==='system/attendedsysupgrade'||id==='system/flash')){
          if(!bar.isConnected)view.before(bar);
        }else bar.remove();
      }
      place();window.addEventListener('hashchange',place);
    }
    function prepareUpgrade(fw){
      const steps=el('ol','sr-steps');
      function step(title,copy,...actions){
        const li=el('li'),row=el('div','sl-check-row');
        li.append(el('b','',title),el('p','',copy));
        row.append(...actions.filter(Boolean));
        if(row.childElementCount)li.append(row);
        steps.append(li);
      }
      step('Save a recovery kit','Keep the release ZIP on your computer. It includes the signed theme and an SSH recovery tool. Export your browser design separately.',
        external('Download v'+selahVersion+' ZIP',kitURL),
        quick('download','Export design',()=>exportDesign({...readDesign(prefs.design),mode:prefs.color})));
      step('Back up the router','Download a configuration backup. Verify SSH access and keep Bootstrap installed.',
        recoveryLink('system/flash','Backup / Flash Firmware'),healthButton(fw));
      step('Switch to Bootstrap','In Language and Style, choose Bootstrap and save. This changes the look of LuCI for everyone.',
        recoveryLink('system/system','Open System settings'));
      step('Request the firmware','If the builder cannot find Selah, enable Advanced mode in Attended Sysupgrade. Remove only luci-theme-selah from the image request. Leave luci-theme-bootstrap in the list. For compatible upgrades, select Keep settings.',
        recoveryLink('system/attendedsysupgrade','Attended Sysupgrade'));
      step('Restore after reboot','Check the new firmware is compatible. Extract the ZIP and run recover.py on your computer. Import your design only if needed.',
        external('Recovery instructions',repository+'#firmware-upgrades'));
      show('Prepare for upgrade',steps,quick('arrow-left','Update center',openUpdates));
    }
    // Read only on demand. Restricted accounts can still use the offline recovery kit.
    async function installedPackages(){
      const rpc=await window.L.require('rpc');
      const result=await rpc.declare({object:'rpc-sys',method:'packagelist',params:['all'],reject:true})(true);
      if(!result?.packages||!Object.keys(result.packages).length)throw Error();
      return result.packages;
    }
    async function installationHealth(fw){
      const box=el('div','sr-health'),list=el('dl'),note=el('p','sr-note');
      note.setAttribute('role','status');
      function field(label){
        const value=el('dd','','Checking…');
        list.append(el('dt','',label),value);
        return (text,state='')=>{value.textContent=text;value.dataset.state=state};
      }
      const series=field('OpenWrt'),pkg=field('Installed package'),css=field('Loaded styles'),
        fallback=field('Bootstrap'),feed=field('Update feed'),key=field('Signing key');
      series(fw+(supports(fw)?' · Supported':' · Check compatibility'),supports(fw)?'ok':'warn');
      const revision=getComputedStyle(root).getPropertyValue('--selah-revision').trim();
      const same=revision===selahVersion.replaceAll('.','-');
      css(same?'Matches v'+selahVersion:'Reload LuCI',same?'ok':'warn');
      const links=el('div','sl-check-row');
      links.append(external('Recovery kit',kitURL),external('Repair guide',repository+'#firmware-upgrades'));
      box.append(list,note,links);
      const back=quick('arrow-left','Update center',openUpdates);
      show('Installation health',box,back);
      const unknown='Unavailable';
      if(!source){
        for(const set of [pkg,fallback,feed,key])set('Preview only');
        note.textContent='Open Selah on the router to check packages and update settings.';return;
      }
      note.textContent='Reading installation details from this router…';
      let missing=false,mismatch=false,restricted=false;
      const unavailable=set=>{restricted=true;set(unknown)};
      async function packages(){
        try{
          const all=await installedPackages();
          const version=all[themePackage];
          const match=typeof version==='string'&&version.replace(/-r\d+$/,'')===selahVersion;
          pkg(version||'Not listed',match?'ok':'warn');
          const present=!!all['luci-theme-bootstrap'];
          fallback(present?'Installed':'Not listed',present?'ok':'warn');
          if(!match||!present)mismatch=true;
        }catch{unavailable(pkg);unavailable(fallback)}
      }
      async function setting(path,expected,set){
        try{
          const fs=await window.L.require('fs');
          const data=await fs.read(path);
          if(typeof data!=='string')throw Error();
          const matches=data.trim()===expected;
          if(!matches)mismatch=true;
          set(matches?'Matches release':'Different',matches?'ok':'warn');
        }catch(error){
          if(error?.name==='NotFoundError'){missing=true;set('Not found')}
          else unavailable(set);
        }
      }
      await Promise.all([packages(),setting('/etc/apk/repositories.d/selah.list',feedURL,feed),
        setting('/etc/apk/keys/selah.pub.pem',trustedKey,key)]);
      note.textContent=(mismatch?'Review the differences before updating. ':missing?'A one-time installation can omit the feed and key. ':!same?'Refresh this page before checking again. ':'')+
        (restricted?'Some checks require additional access. ':'')+
        'To check all theme files, use the matching recovery kit and its --check command.';
      box.append(quick('rotate-ccw','Check again',()=>installationHealth(fw)));
    }
