let refreshDesign=()=>{};
    async function processImage(file,logo,full=false){
      if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>3145728)
        throw Error('Choose a PNG, JPEG or WebP image under 3 MB.');
      const pixels=await createImageBitmap(file);
      try{
        if(pixels.width*pixels.height>24000000)throw Error('Choose a smaller image.');
        const canvas=document.createElement('canvas');
        const fit=Math.min(1,(logo?128:full?1440:880)/pixels.width,(logo?128:full?1440:460)/pixels.height);
        canvas.width=Math.max(1,Math.round(pixels.width*fit));canvas.height=Math.max(1,Math.round(pixels.height*fit));
        canvas.getContext('2d').drawImage(pixels,0,0,canvas.width,canvas.height);
        let value=canvas.toDataURL(logo?'image/png':'image/jpeg',.8);
        for(let q=.7;full&&q>.29&&!imageOK(value,false);q-=.1)value=canvas.toDataURL('image/jpeg',q);
        if(!imageOK(value,logo))throw Error('Choose a smaller image.');
        return value;
      }finally{pixels.close()}
    }
    function customize(start){
      const snapshot=()=>({...readDesign(prefs.design),mode:prefs.color});
      const initial=snapshot();
      let draft=snapshot(),page=start==='Widgets'?'Layout':['Login','Brand','Layout','Files'].includes(start)?start:'Style',busy=false;
      let mobilePreview=false;
      const changed=()=>Object.keys(initial).some(k=>Array.isArray(initial[k])?
        initial[k].join()!==draft[k].join():initial[k]!==draft[k]);
      const frame=el('div','sp-root'),stage=el('div','sp-stage'),editor=el('div','sp-editor');
      const tabs=el('div','sp-tabs'),form=el('div','sp-form'),foot=el('div','sp-foot');
      const error=el('div','sp-error');error.setAttribute('role','alert');
      const iconButton=(icon,title,fn)=>{
        const b=button('sp-icon',title,fn);b.append(glyph(icon));return b;
      };
      const action=(icon,title,fn)=>{
        const b=button('sp-action',title,fn);b.append(glyph(icon),el('span','',title));return b;
      };
      const section=(title,...nodes)=>{
        const box=el('div','sp-field');box.append(el('b','',title),...nodes);form.append(box);return box;
      };
      const hint=t=>el('div','sp-hint',t);
      const row=(...nodes)=>{const line=el('div','sp-row');line.append(...nodes);return line};
      const reset=action('rotate-ccw','Reset',()=>{draft={...defaults(),mode:'auto'};render();preview()});
      label(reset,'Reset personalization to defaults');
      const cancel=button('sp-cancel','Cancel',closeDialog,'Cancel');
      let confirmClose;
      function keepEditing(){
        confirmClose.remove();confirmClose=null;
        for(const node of frame.children)node.inert=false;
        frame.classList.remove('sp-confirming');cancel.focus();
      }
      guardEditor=()=>{
        if(confirmClose){keepEditing();return}
        if(frame.classList.contains('sp-enlarged')){stage.querySelector('.sp-expand').click();return}
        if(!changed()&&!busy){dlg.close();return}
        for(const node of frame.children)node.inert=true;
        confirmClose=el('div','sp-confirm');
        confirmClose.setAttribute('role','alertdialog');
        confirmClose.setAttribute('aria-label','Discard unsaved changes?');
        const keep=button('sp-action','Keep editing',keepEditing,'Keep editing');
        const discard=button('sp-remove','Discard changes',()=>dlg.close(),'Discard changes');
        confirmClose.append(el('b','','Discard unsaved changes?'),hint('You can keep editing and save your design before closing.'),row(keep,discard));
        frame.classList.add('sp-confirming');frame.append(confirmClose);keep.focus();
      };
      function leave(e){if(changed()){e.preventDefault();e.returnValue=''}}
      window.addEventListener('beforeunload',leave);
      const commit=button('sp-save','Save changes',()=>{
        if(busy)return;
        if(draft.loginScene==='image'&&!draft.loginWall){
          page='Login';render();
          error.textContent='Upload a login image or select a different background.';return;
        }
        const old=snapshot();
        draft.name=draft.name.trim();draft.subtitle=draft.subtitle.trim();
        draft.loginName=draft.loginName.trim();draft.welcome=draft.welcome.trim();
        try{prefs.design=readDesign(draft,true)}catch{error.textContent='Check your display text for unsupported characters.';return}
        prefs.color=draft.mode;
        if(!save()){
          prefs.design=readDesign(old);prefs.color=old.mode;
          error.textContent='Unable to save. Allow browser storage or remove a large image.';return;
        }
        const layoutChanged=['order','hidden'].some(k=>old[k].join()!==draft[k].join());
        dlg.close();refreshDesign(old.duration!==draft.duration,layoutChanged);
        notify('Personalization saved in this browser');
      },'Save changes');
      foot.append(reset,cancel,commit);
      editor.append(tabs,form);
      frame.append(stage,editor,error,foot);
      const pages=['Style','Brand','Login','Layout','Files'];
      for(const name of pages){
        const tab=button('',name,()=>{page=name;render()},name);
        tab.dataset.page=name;tabs.append(tab);
      }
      function preview(){
        previewDesign=draft;color();paintBrand(draft);
        for(const b of form.querySelectorAll('[data-choice]'))
          b.setAttribute('aria-pressed',String(b.dataset.value===String(draft[b.dataset.choice])));
        for(const b of form.querySelectorAll('.sp-preset')){
          const v=b.dataset;
          b.setAttribute('aria-pressed',String(draft.mode===v.mode&&draft.loginScene===v.value&&draft.accent===v.accent&&
            String(draft.compact)===v.compact&&draft.loginMode==='match'&&!draft.loginAccent&&draft.loginLayout!=='minimal'));
        }
        stage.classList.remove('lg-mobile');
        frame.classList.toggle('sp-login',page==='Login');
        if(page==='Login'){loginSample();return}
        const top=el('div','sp-mini-brand'),identity=el('div');
        identity.append(el('b','',draft.name||'Selah'),el('small','',draft.subtitle||hostname));
        top.append(el('span','sp-mini-logo'),identity);
        const demo=el('div','sp-mini-grid');
        arrange(draft,id=>{
          const tile=el('div','sp-tile');
          tile.dataset.id=id;
          tile.append(glyph(cards[id][1]),el('span','',id==='traffic'?'Traffic · '+draft.duration/60+' min':cards[id][0]));
          demo.append(tile);return tile;
        });
        const opening=el('div','sp-opening','Opens on '+landings[draft.landing]);
        stage.replaceChildren(el('div','sp-kicker','Live preview'),top,demo,opening);
      }
      function options(key,choices,change=preview){
        const line=el('div','sp-options');
        for(const [value,text] of choices){
          const b=button('',text,()=>{draft[key]=value;change()},text);
          b.dataset.choice=key;b.dataset.value=value;line.append(b);
        }
        return line;
      }
      function field(key,title,max,placeholder){
        const input=el('input','sp-input');label(input,title);input.maxLength=max;
        input.placeholder=placeholder;input.value=draft[key];
        input.oninput=()=>{draft[key]=input.value;preview()};
        section(title,input);
      }
      function choose(key,title,entries){
        const select=el('select','sp-input');label(select,title);
        for(const [id,text] of entries)select.add(new Option(text,id));
        select.value=draft[key];select.onchange=()=>{draft[key]=key==='duration'?Number(select.value):select.value;preview()};
        section(title,select);
      }
      function upload(title,accept,handler){
        const file=el('input');file.type='file';file.accept=accept;file.hidden=true;label(file,title+' file');
        const pick=action('upload',title,()=>file.click());
        file.onchange=async()=>{
          const chosen=file.files[0];file.value='';
          if(!chosen||busy)return;
          busy=true;commit.disabled=true;reset.disabled=true;editor.inert=true;error.textContent='';
          const y=form.scrollTop,previous=page;
          try{
            await handler(chosen);
            if(dlg.open&&frame.isConnected){render();if(page===previous)form.scrollTop=y}
          }catch(e){error.textContent=e.name==='Error'?e.message:'Could not read this file. Check the file type and try again.'}
          finally{busy=false;commit.disabled=false;reset.disabled=false;editor.inert=false}
        };
        return row(pick,file);
      }
      function artwork(key,title){
        const logo=key==='logo'||key==='loginLogo';
        const line=upload(title,'image/png,image/jpeg,image/webp',async file=>{
          draft[key]=await processImage(file,logo,key==='loginWall');
          if(key==='loginWall')draft.loginScene='image';
          if(key==='wall')draft.backdrop='image';
        });
        if(draft[key])line.append(button('sp-remove','Remove '+(logo?'logo':'background'),()=>{
          const y=form.scrollTop;
          draft[key]='';
          if(key==='wall')draft.backdrop='waves';
          if(key==='loginWall')draft.loginScene='auto';
          render();form.scrollTop=y;
        },'Remove'));
        return line;
      }
      function positionEditor(prefix){
        const box=el('div','sp-position');
        for(const [axis,name] of [['X','Horizontal'],['Y','Vertical']]){
          const key=prefix+axis,input=el('input'),amount=el('span','',draft[key]+'%');
          input.type='range';input.min=0;input.max=100;input.value=draft[key];
          label(input,name+' image position');
          input.oninput=()=>{
            draft[key]=Number(input.value);amount.textContent=input.value+'%';
            root.style.setProperty(prefix==='login'?'--lg-position':'--sp-position',draft[prefix+'X']+'% '+draft[prefix+'Y']+'%');
          };
          box.append(row(el('span','',name),input,amount));
        }
        box.append(hint('Position changes the cropped edges. The full image stays in the file.'));
        return box;
      }
      function loginSample(){
        const sample=el('div','lg-sample'),card=el('div','lg-example');
        // Decorative labels only. Never create a second sign-in form.
        card.append(loginIdentity(draft),el('strong','','Authorization Required'));
        if(draft.welcome)card.append(el('p','lg-welcome',draft.welcome));
        for(const field of ['Username','Password']){
          card.append(el('span','lg-label',field),el('div','lg-input',field==='Username'?'root':'••••••••'));
        }
        card.append(el('div','lg-submit','Log in'));
        sample.append(card);
        const expand=button('sp-expand','Enlarge login preview',()=>{
          const large=frame.classList.toggle('sp-enlarged');
          expand.textContent=large?'Back to editor':'Enlarge preview';
          label(expand,large?'Back to editor':'Enlarge login preview');
          expand.focus();
        },'Enlarge preview');
        const devices=el('div','sp-device');
        function setDevice(phone){
          mobilePreview=phone;
          stage.classList.toggle('lg-mobile',phone);
          for(const item of devices.children)item.setAttribute('aria-pressed',String((item===devices.lastChild)===phone));
        }
        for(const [icon,title,phone] of [['monitor','Desktop preview',false],['smartphone','Mobile preview',true]]){
          const b=iconButton(icon,title,()=>setDevice(phone));devices.append(b);
        }
        setDevice(mobilePreview);
        const head=row(devices,expand);
        stage.replaceChildren(head,sample,hint('Preview only. Your router’s sign-in process stays the same.'));
      }
      function loginPicker(key,title){
        const pick=el('input','sp-picker');pick.type='color';label(pick,title);
        pick.value=draft[key]||draft.accent;
        const hex=el('span','sp-hex',pick.value.toUpperCase());
        pick.oninput=()=>{draft[key]=pick.value;hex.textContent=pick.value.toUpperCase();preview()};
        const box=el('label','sp-custom');box.append(pick,el('span','',title),hex);return box;
      }
      function loginEditor(){
        const redraw=()=>{
          const y=form.scrollTop;
          const focused=document.activeElement?.getAttribute('aria-label');
          render();form.scrollTop=y;
          if(focused)[...form.querySelectorAll('[aria-label]')].find(n=>n.getAttribute('aria-label')===focused)?.focus({preventScroll:true});
        };
        section('Login screen',options('loginLayout',[['split','Split'],['center','Centered'],['minimal','Minimal']],()=>{if(draft.loginScene==='image'&&!draft.loginWall)draft.loginScene='auto';redraw()}));
        if(draft.loginLayout!=='minimal'){
          const picks=el('div','lg-scenes');
          for(const [key,title] of [['auto','Auto'],['dawn','Dawn'],['dusk','Dusk'],['midnight','Midnight'],['fjord','Fjord'],['mesa','Mesa'],['grove','Grove']]){
            const item=button('lg-scene',title,()=>{draft.loginScene=key;redraw()});
            item.dataset.choice='loginScene';item.dataset.value=key;
            item.append(el('span','lg-sky'),el('span','',title));picks.append(item);
          }
          const choices=options('loginScene',[['solid','Solid'],['gradient','Gradient'],['image','Image']],redraw);
          const bg=section('Background',picks,choices);
          if(draft.loginScene==='auto')bg.append(hint('Dawn in light mode, Midnight in dark mode.'));
          if(['gradient','solid'].includes(draft.loginScene))bg.append(loginPicker('loginFrom',draft.loginScene==='solid'?'Background color':'Start color'));
          if(draft.loginScene==='gradient')bg.append(loginPicker('loginTo','End color'));
          if(draft.loginScene==='image'){
            bg.append(artwork('loginWall',draft.loginWall?'Replace login image':'Upload login image'),
              draft.loginWall?positionEditor('login'):hint('PNG, JPEG or WebP up to 3 MB. The image stays in this browser.'));
          }
        }else section('Background',hint('Minimal uses a plain background. Switch to Split or Centered to show artwork.'));
        section('Appearance',options('loginMode',[['match','Dashboard'],['light','Light'],['dark','Dark']]));
        const match=el('input');match.type='checkbox';match.checked=!draft.loginAccent;label(match,'Use dashboard accent');
        match.onchange=()=>{draft.loginAccent=match.checked?'':draft.accent;redraw()};
        const caption=el('label','lg-match');caption.append(match,el('span','','Use dashboard accent'));
        const accent=section('Accent color',caption);
        if(draft.loginAccent)accent.append(loginPicker('loginAccent','Login accent'));
        field('loginName','Login display name',32,draft.name||'Selah');
        field('welcome','Welcome message',100,'Optional message above the form');
        section('Login logo',artwork('loginLogo',draft.loginLogo?'Replace login logo':'Upload login logo'),
          hint('Leave blank to use the dashboard logo. Anyone using this browser can see your login design.'));
        section('Defaults',action('rotate-ccw','Reset login screen',()=>{Object.assign(draft,loginDefaults());render()}));
      }
      function layoutEditor(){
        const list=el('div','sp-list');let dragging;
        const move=(from,to,focus)=>{
          if(from===to||from<0||to<0||to>=cardIds.length)return;
          const [id]=draft.order.splice(from,1);draft.order.splice(to,0,id);
          paintList();preview();
          const item=list.children[to];
          (item.querySelector('button.'+focus+':enabled')||item.querySelector('input')).focus({preventScroll:true});
          item.scrollIntoView({block:'nearest'});
        };
        function paintList(){
          list.replaceChildren();
          draft.order.forEach((id,index)=>{
            const title=cards[id][0],item=el('div','sp-sort'),box=el('input');
            if(optionalCards.includes(id))item.classList.add('sp-optional');
            box.type='checkbox';box.checked=!draft.hidden.includes(id);label(box,'Show '+title);
            box.onchange=()=>{
              if(!box.checked&&draft.hidden.length===cardIds.length-1){
                box.checked=true;error.textContent='Keep at least one card visible.';return;
              }
              error.textContent='';
              draft.hidden=box.checked?draft.hidden.filter(k=>k!==id):draft.hidden.concat(id);
              preview();
            };
            const up=iconButton('arrow-up','Move '+title+' up',()=>move(index,index-1,'sp-up'));
            const down=iconButton('arrow-down','Move '+title+' down',()=>move(index,index+1,'sp-down'));
            up.classList.add('sp-up');down.classList.add('sp-down');
            up.disabled=!index;down.disabled=index===cardIds.length-1;
            const caption=el('label');caption.append(box,el('span','',title));
            const grip=el('span','sp-grip');grip.append(glyph('grip-vertical'));grip.draggable=true;
            grip.ondragstart=e=>{dragging=index;e.dataTransfer.setData('text/plain',id);e.dataTransfer.effectAllowed='move'};
            grip.ondragend=()=>{dragging=undefined;item.classList.remove('sp-over')};
            item.ondragover=e=>{if(dragging!=null){e.preventDefault();item.classList.add('sp-over')}};
            item.ondragleave=()=>item.classList.remove('sp-over');
            item.ondrop=e=>{
              e.preventDefault();item.classList.remove('sp-over');
              if(dragging!=null)move(dragging,index,'sp-up');dragging=undefined;
            };
            item.append(grip,caption,up,down);list.append(item);
          });
        }
        paintList();
        choose('landing','Default landing page',Object.entries(landings));
        choose('duration','Traffic history',[[60,'1 minute'],[300,'5 minutes'],[900,'15 minutes']]);
        section('Dashboard widgets',hint('Check a widget to show it. Drag the handles or use the arrows to move it.'),list);
      }
      function files(){
        section('Personalization file',hint('Export the settings shown here, including visible images and display text. Unused backgrounds are excluded. Device labels, router configuration, favorites and update permissions stay out of the file.'),
          action('download','Export preferences',()=>{
            if(draft.loginScene==='image'&&!draft.loginWall){error.textContent='Choose a login image before exporting.';return}
            exportDesign(draft);
          }));
        section('Restore a saved look',hint('Import a Selah JSON file to preview it. Select Save changes to keep it.'),
          upload('Import preferences','.json,application/json',async file=>{
            if(file.size>1500000)throw Error('Choose a preferences file under 1.5 MB.');
            const data=JSON.parse(await file.text());
            if(data?.format!=='selah-style-1'||!['auto','light','dark'].includes(data.preferences?.mode))
              throw Error('Choose a Selah preferences file.');
            const next=readDesign(data.preferences,true);
            for(const k of ['logo','wall','loginLogo','loginWall'])if(next[k]){
              const [header,body]=next[k].split(',');
              const binary=Uint8Array.from(atob(body),c=>c.charCodeAt(0));
              next[k]=await processImage(new Blob([binary],{type:header.slice(5,-7)}),k==='logo'||k==='loginLogo',k==='loginWall');
            }
            draft={...next,mode:data.preferences.mode};page='Style';
          }));
        section('Storage',hint('Saved in this browser for this router address. Clearing site data removes these settings. Reset restores the default appearance and layout.'));
      }
      function presets(){
        const list=el('div','sp-presets');
        for(const [title,scene,accent,mode,compact] of [
          ['Original','auto','Teal','auto',false],['Alpine','fjord','Ocean','light',false],
          ['Sunset','mesa','Amber','light',true],['Evergreen','grove','Forest','dark',false],
          ['Starlight','midnight','Iris','dark',true],['Harbor','dusk','Rose','auto',false]
        ]){
          const tile=button('sp-preset','Apply '+title+' preset',()=>{
            Object.assign(draft,{mode,accent:accents[accent],compact,loginScene:scene,loginMode:'match',loginAccent:''});
            if(draft.loginLayout==='minimal')draft.loginLayout='split';
            render();
          });
          tile.dataset.value=scene;

          tile.dataset.accent=accents[accent];tile.dataset.mode=mode;tile.dataset.compact=String(compact);
          const mark=el('span','sp-dot');mark.style.background=accents[accent];
          tile.append(el('span','lg-sky'),row(mark,el('span','',title)));list.append(tile);
        }
        section('Presets',list,hint('Sets the theme, spacing, accent and login scenery. Minimal switches to Split. Your names and dashboard cards stay as they are.'));
      }
      function render(){
        error.textContent='';form.replaceChildren();form.scrollTop=0;
        [...tabs.children].forEach(b=>b.setAttribute('aria-pressed',String(page===b.textContent)));
        if(page==='Style'){
          presets();
          section('Appearance',options('mode',[['light','Light'],['dark','Dark'],['auto','System']]));
          const palette=el('div','sp-swatches');
          const picker=el('input','sp-picker');picker.type='color';label(picker,'Custom accent color');
          picker.value=draft.accent;
          const hex=el('span','sp-hex',draft.accent.toUpperCase());
          const setAccent=value=>{draft.accent=value;picker.value=value;hex.textContent=value.toUpperCase();preview()};
          for(const [name,value] of Object.entries(accents)){
            const b=button('sp-swatch',name,()=>setAccent(value));
            b.dataset.choice='accent';b.dataset.value=value;
            b.style.setProperty('--tone',value);b.style.color=luminance(toRGB(value))>.179?'#000':'#fff';b.append(glyph('check'));palette.append(b);
          }
          picker.oninput=()=>setAccent(picker.value);
          const custom=el('label','sp-custom');custom.append(picker,el('span','','Custom'),hex);
          section('Accent color',palette,custom);
          section('Spacing',options('compact',[[false,'Comfortable'],[true,'Compact']]));
          section('Motion',options('reduced',[[false,'System'],[true,'Reduced']]));
        }else if(page==='Brand'){
          field('name','Display name',32,'Selah');field('subtitle','Subtitle',48,hostname);
          section('Sidebar logo',artwork('logo',draft.logo?'Replace logo':'Upload logo'),hint('PNG, JPEG or WebP, up to 3 MB. Square images work best.'));
          const bg=section('Router card background',options('backdrop',[['waves','Waves'],['plain','Plain'],...(draft.wall?[['image','Image']]:[])],()=>{
            const y=form.scrollTop;render();form.scrollTop=y;
          }),artwork('wall',draft.wall?'Replace background':'Upload background'));
          if(draft.wall&&draft.backdrop==='image')bg.append(positionEditor('wall'));
        }else if(page==='Login')loginEditor();
        else if(page==='Layout')layoutEditor();
        else files();
        const fields={
          Style:['mode','accent','compact','reduced'],
          Brand:['name','subtitle','logo','wall','backdrop','wallX','wallY'],
          Layout:['order','hidden','landing','duration']
        }[page];
        if(fields)section('Defaults',action('rotate-ccw','Reset '+page.toLowerCase(),()=>{
          const original={...defaults(),mode:'auto'};
          for(const k of fields)draft[k]=original[k];
          render();
        }));
        preview();
      }
      dlg.addEventListener('close',()=>{
        guardEditor=null;window.removeEventListener('beforeunload',leave);
        previewDesign=null;color();paintBrand(prefs.design);updateColor();
        if(frame.isConnected)dlg.replaceChildren();
      },{once:true});
      render();show('Personalize Selah',frame);
      if(start==='Widgets'){
        const first=form.querySelector('.sp-optional input');
        first?.focus({preventScroll:true});
        first?.scrollIntoView({block:'center'});
      }
    }

    function exportDesign(draft){
      // Only include artwork used by the selected design. Drop dormant uploads from the file.
      const portable={...draft};
      if(draft.backdrop!=='image'||draft.hidden.includes('hero'))portable.wall='';
      if(!portable.wall&&portable.backdrop==='image')portable.backdrop='plain';
      if(draft.loginLayout==='minimal'||draft.loginScene!=='image')portable.loginWall='';
      if(!portable.loginWall&&portable.loginScene==='image')portable.loginScene='auto';
      const data=JSON.stringify({format:'selah-style-1',preferences:portable},null,2);
      const a=el('a');a.download='selah-preferences.json';
      a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
    }
