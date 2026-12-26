// A fixed schema shared by local storage and file imports. No URLs, CSS or HTML.
  const cards={
    hero:['Router','router'],radios:['Wi-Fi networks','wifi'],traffic:['Network traffic','chart-spline'],
    devices:['Wi-Fi devices','monitor-smartphone'],resources:['System resources','cpu'],shortcuts:['Shortcuts','arrow-right']
  };
  const cardIds=Object.keys(cards);
  // Keep full-width sections and orphaned cards aligned in both layouts.
  function arrange(d,add){
    let single;
    for(const id of d.order){
      if(d.hidden.includes(id))continue;
      const card=add(id);
      if(id==='resources'||id==='shortcuts'){
        if(single)single.classList.add('sd-wide');
        card.classList.add('sd-wide');single=null;
      }else single=single?null:card;
    }
    if(single)single.classList.add('sd-wide');
  }
  const landings={home:'Overview',devices:'Devices',map:'Network map',traffic:'Traffic',detail:'Detailed view'};
  const accents={Teal:'#007563',Ocean:'#1872da',Iris:'#7654dc',Rose:'#c33168',Amber:'#bf670e',Forest:'#268246'};
  const loginDefaults=()=>({
    loginLayout:'split',loginScene:'auto',loginMode:'match',loginAccent:'',
    loginFrom:'#176d71',loginTo:'#202447',loginName:'',welcome:'',loginLogo:'',loginWall:''
  });
  const defaults=()=>({name:'',subtitle:'',logo:'',wall:'',accent:accents.Teal,compact:false,reduced:false,
    backdrop:'waves',landing:'home',duration:300,order:[...cardIds],hidden:[],...loginDefaults()});
  const imageOK=(value,logo)=>typeof value==='string'&&value.length<360000&&(!value||
    (logo?/^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/]+={0,2}$/:/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/).test(value));
  const validText=(v,n)=>typeof v==='string'&&v.length<=n&&!/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(v);
  function readDesign(d,strict=false){
    const ids=v=>Array.isArray(v)&&v.length<=cardIds.length&&new Set(v).size===v.length&&v.every(k=>cardIds.includes(k));
    const hex=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
    // Earlier designs have no login fields. Preserve the rest of their settings.
    if(d&&typeof d==='object'&&!Array.isArray(d))d={...loginDefaults(),...d};
    if(d&&['split','center','minimal'].includes(d.loginLayout)&&
       ['auto','dawn','dusk','midnight','solid','gradient','image'].includes(d.loginScene)&&
       ['match','light','dark'].includes(d.loginMode)&&(d.loginAccent===''||hex(d.loginAccent))&&
       hex(d.loginFrom)&&hex(d.loginTo)&&validText(d.loginName,32)&&validText(d.welcome,100)&&
       imageOK(d.loginLogo,true)&&imageOK(d.loginWall,false)&&(d.loginScene!=='image'||d.loginWall)&&
       validText(d.name,32)&&validText(d.subtitle,48)&&imageOK(d.logo,true)&&imageOK(d.wall,false)&&
       hex(d.accent)&&typeof d.compact==='boolean'&&typeof d.reduced==='boolean'&&
       ['waves','plain','image'].includes(d.backdrop)&&(d.backdrop!=='image'||d.wall)&&Object.keys(landings).includes(d.landing)&&
       [60,300,900].includes(d.duration)&&ids(d.order)&&d.order.length===cardIds.length&&ids(d.hidden)&&d.hidden.length<cardIds.length){
      return Object.fromEntries(Object.keys(defaults()).map(k=>[k,Array.isArray(d[k])?[...d[k]]:d[k]]));
    }
    if(strict)throw Error('Choose a valid Selah preferences file.');
    return defaults();
  }
  // Keep text legible even for extreme swatches. Preserve the selected hue in tinted surfaces.
  function accentText(hex,dark){
    const rgb=hex.slice(1).match(/../g).map(v=>parseInt(v,16));
    for(let n=0;n<=20;n++){
      const tone=rgb.map(x=>Math.round(x+(dark?255-x:-x)*n/20));
      const lum=tone.map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
        .reduce((sum,c,i)=>sum+c*[.2126,.7152,.0722][i],0);
      if(dark?lum>=.53:lum<=.115)return 'rgb('+tone.join(',')+')';
    }
  }
  function applyDesign(d){
    const style=root.style;
    root.dataset.density=d.compact?'compact':'comfortable';
    root.dataset.motion=d.reduced?'reduced':'system';
    root.dataset.backdrop=d.backdrop;
    const dark=root.dataset.darkmode==='true';
    for(const name of ['--green','--wash','--sl-focus','--sp-logo','--sp-wall'])style.removeProperty(name);
    if(d.accent!==accents.Teal){
      const ink=accentText(d.accent,dark);
      style.setProperty('--green',ink);
      style.setProperty('--sl-focus',ink);
      style.setProperty('--wash','color-mix(in srgb,'+d.accent+' '+(dark?'16%':'9%')+',var(--card))');
    }
    if(d.logo)style.setProperty('--sp-logo','url("'+d.logo+'")');
    if(d.wall&&d.backdrop==='image')style.setProperty('--sp-wall','url("'+d.wall+'")');
  }
