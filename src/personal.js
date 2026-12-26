let refreshDesign=()=>{};
    async function processImage(file,logo){
      if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>3145728)
        throw Error('Choose a PNG, JPEG or WebP image under 3 MB.');
      const pixels=await createImageBitmap(file);
      try{
        if(pixels.width*pixels.height>24000000)throw Error('Choose a smaller image.');
        const canvas=document.createElement('canvas');
        const fit=Math.min(1,(logo?128:880)/pixels.width,(logo?128:460)/pixels.height);
        canvas.width=Math.max(1,Math.round(pixels.width*fit));canvas.height=Math.max(1,Math.round(pixels.height*fit));
        canvas.getContext('2d').drawImage(pixels,0,0,canvas.width,canvas.height);
        const value=canvas.toDataURL(logo?'image/png':'image/jpeg',.76);
        if(!imageOK(value,logo))throw Error('Choose a smaller image.');
        return value;
      }finally{pixels.close()}
    }
    function customize(){
      const snapshot=()=>({...readDesign(prefs.design),mode:prefs.color});
      let draft=snapshot(),page='Style',busy=false;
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
      const cancel=button('sp-cancel','Cancel',()=>dlg.close(),'Cancel');
      const commit=button('sp-save','Save changes',()=>{
        if(busy)return;
        const old=snapshot();
        draft.name=draft.name.trim();draft.subtitle=draft.subtitle.trim();
        try{prefs.design=readDesign(draft,true)}catch{error.textContent='Check the display name and subtitle.';return}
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
      const pages=['Style','Brand','Layout','Files'];
      for(const name of pages)tabs.append(button('',name,()=>{page=name;render()},name));
      function preview(){
        previewDesign=draft;color();paintBrand(draft);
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
        for(const b of form.querySelectorAll('[data-choice]'))
          b.setAttribute('aria-pressed',String(b.dataset.value===String(draft[b.dataset.choice])));
      }
      function options(key,choices){
        const line=el('div','sp-options');
        for(const [value,text] of choices){
          const b=button('',text,()=>{draft[key]=value;preview()},text);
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
          try{
            await handler(chosen);
            if(dlg.open&&frame.isConnected){render();preview()}
          }catch(e){error.textContent=e.name==='Error'?e.message:'Could not read this file. Check the file type and try again.'}
          finally{busy=false;commit.disabled=false;reset.disabled=false;editor.inert=false}
        };
        return row(pick,file);
      }
      function artwork(key,title){
        const logo=key==='logo';
        const line=upload(title,'image/png,image/jpeg,image/webp',async file=>{
          draft[key]=await processImage(file,logo);if(!logo)draft.backdrop='image';
        });
        if(draft[key])line.append(button('sp-remove','Remove '+(logo?'logo':'background'),()=>{
          draft[key]='';if(!logo)draft.backdrop='waves';render();preview();
        },'Remove'));
        return line;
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
        section('Overview cards',hint('Drag the handles or use the arrows. Uncheck a card to hide it.'),list);
      }
      function files(){
        section('Personalization file',hint('Export the settings shown here, including any images and display text. Device labels, router configuration, favorites and update permissions stay out of the file.'),
          action('download','Export preferences',()=>{
            const data=JSON.stringify({format:'selah-style-1',preferences:draft},null,2);
            const a=el('a');a.download='selah-preferences.json';
            a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));
            a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
          }));
        section('Restore a saved look',hint('Import a Selah JSON file to preview it. Select Save changes to keep it.'),
          upload('Import preferences','.json,application/json',async file=>{
            if(file.size>800000)throw Error('Choose a preferences file under 800 KB.');
            const data=JSON.parse(await file.text());
            if(data?.format!=='selah-style-1'||!['auto','light','dark'].includes(data.preferences?.mode))
              throw Error('Choose a Selah preferences file.');
            const next=readDesign(data.preferences,true);
            for(const k of ['logo','wall'])if(next[k]){
              const [header,body]=next[k].split(',');
              const binary=Uint8Array.from(atob(body),c=>c.charCodeAt(0));
              next[k]=await processImage(new Blob([binary],{type:header.slice(5,-7)}),k==='logo');
            }
            draft={...next,mode:data.preferences.mode};page='Style';
          }));
        section('Storage',hint('Saved in this browser for this router address. Clearing site data removes these settings. Reset restores the default appearance and layout.'));
      }
      function render(){
        error.textContent='';form.replaceChildren();form.scrollTop=0;
        [...tabs.children].forEach(b=>b.setAttribute('aria-pressed',String(page===b.textContent)));
        if(page==='Style'){
          section('Appearance',options('mode',[['light','Light'],['dark','Dark'],['auto','System']]));
          const palette=el('div','sp-swatches');
          const picker=el('input','sp-picker');picker.type='color';label(picker,'Custom accent color');
          picker.value=draft.accent;
          const hex=el('span','sp-hex',draft.accent.toUpperCase());
          const setAccent=value=>{draft.accent=value;picker.value=value;hex.textContent=value.toUpperCase();preview()};
          for(const [name,value] of Object.entries(accents)){
            const b=button('sp-swatch',name,()=>setAccent(value));
            b.dataset.choice='accent';b.dataset.value=value;
            b.style.setProperty('--tone',value);b.append(glyph('check'));palette.append(b);
          }
          picker.oninput=()=>setAccent(picker.value);
          const custom=el('label','sp-custom');custom.append(picker,el('span','','Custom'),hex);
          section('Accent color',palette,custom);
          section('Spacing',options('compact',[[false,'Comfortable'],[true,'Compact']]));
          section('Motion',options('reduced',[[false,'System'],[true,'Reduced']]));
        }else if(page==='Brand'){
          field('name','Display name',32,'Selah');field('subtitle','Subtitle',48,hostname);
          section('Sidebar logo',artwork('logo',draft.logo?'Replace logo':'Upload logo'),hint('PNG, JPEG or WebP, up to 3 MB. Square images work best.'));
          section('Router card background',options('backdrop',[['waves','Waves'],['plain','Plain'],...(draft.wall?[['image','Image']]:[])]),artwork('wall',draft.wall?'Replace background':'Upload background'));
        }else if(page==='Layout')layoutEditor();
        else files();
        preview();
      }
      dlg.addEventListener('close',()=>{
        previewDesign=null;color();paintBrand(prefs.design);updateColor();
        if(frame.isConnected)dlg.replaceChildren();
      },{once:true});
      render();show('Personalize Selah',frame);
    }
