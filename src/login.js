// Login appearance is applied before menu initialization on the public LuCI page.
  function loginColors(d){
    const dark=d.loginMode==='match'?root.dataset.darkmode==='true':d.loginMode==='dark';
    const scene=d.loginScene==='auto'?(dark?'midnight':'dawn'):d.loginScene;
    root.dataset.loginLayout=d.loginLayout;
    root.dataset.loginDark=String(dark);
    root.dataset.loginScene=scene;
    const css=root.style;
    css.setProperty('--lg-position',scene==='image'?d.loginX+'% '+d.loginY+'%':'center');
    const accent=d.loginAccent||d.accent;
    css.setProperty('--lg-accent',accent===accents.Teal?(dark?'#64ddbf':'#007563'):accentText(accent,dark));
    css.setProperty('--lg-from',d.loginFrom);
    css.setProperty('--lg-to',d.loginTo);
    if(d.loginLogo)css.setProperty('--lg-logo','url("'+d.loginLogo+'")');
    else css.removeProperty('--lg-logo');
    if(scene==='image'&&d.loginWall)css.setProperty('--lg-image','url("'+d.loginWall+'")');
    else css.removeProperty('--lg-image');
  }
  function loginIdentity(d){
    const brand=document.createElement('div');
    brand.className='lg-identity';
    brand.textContent=d.loginName||d.name||'Selah';
    return brand;
  }
  function brandLogin(){
    const h=document.querySelector('#modal_overlay > .modal.login h4');
    if(!h)return false;
    const d=prefs.design;
    h.parentElement.querySelectorAll(':scope > .lg-identity,:scope > .lg-welcome').forEach(n=>n.remove());
    h.before(loginIdentity(d));
    if(d.welcome){
      const text=document.createElement('p');
      text.className='lg-welcome';text.textContent=d.welcome;h.after(text);
    }
    return true;
  }
  if(!source){
    // The offline sample switches between the dashboard and the login in one document.
    window.addEventListener('hashchange',()=>brandLogin());brandLogin();
  }
