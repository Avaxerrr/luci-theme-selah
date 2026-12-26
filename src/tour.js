// Optional, self-contained introduction. No tracking or first-visit flags.
    function tourButton(){
      const btn=button('st-launch','Take a tour',tour);
      btn.append(glyph('circle-question-mark'),el('span','','Take a tour'),glyph('chevron-right'));
      return btn;
    }
    function tour(){
      const pages=[
        ['Find your way around','Basic keeps everyday pages close. Advanced shows every page your account can access. Use the star beside a page title to pin it.',[['menu','Basic'],['list-tree','Advanced'],['star','Favorites']]],
        ['Jump to a setting','Press Ctrl+K or tap Search. Try “login” to edit the sign-in screen, or “widgets” to change your dashboard. Use the arrows and Enter to choose a result.',[['search','Search settings'],['arrow-right','Widgets']]],
        ['Read the dashboard','Live updates pauses or resumes the display. Traffic shows the selected WAN interface, so local file transfers between Wi-Fi devices may not appear there.',[['globe','WAN'],['chart-spline','Traffic'],['pause','Pause']]],
        ['Choose your widgets','Open Personalize → Layout. Check the widgets you want and move them with the arrows. WAN totals, Wi-Fi signal and DHCP leases use existing status data.',[['chart-spline','Totals'],['signal','Signal'],['network','Leases']]],
        ['Make Selah yours','Try a style preset or customize your login. Save changes in this browser. To use the design elsewhere, export it under Files and import it in the other browser.',[['palette','Style'],['monitor','Login'],['download','Export']]]
      ];
      let index=0;
      const body=el('div','st-tour'),status=el('div','st-status'),art=el('div','st-art');
      const title=el('h4'),desc=el('p'),nav=el('div','st-nav'),steps=el('div','st-steps');
      status.setAttribute('aria-live','polite');
      const skip=button('st-skip','Skip tour',()=>dlg.close(),'Skip tour');
      const prev=button('st-back','Previous step',()=>go(index-1),'Back');
      const next=button('st-next','Next',()=>index===pages.length-1?dlg.close():go(index+1),'Next');
      const edit=button('st-back','Open personalization',()=>customize(),'Personalize');
      nav.append(skip,prev,edit,next);
      pages.forEach((page,i)=>{
        const step=button('st-step',page[0],()=>go(i));
        steps.append(step);
      });
      function go(i){
        index=Math.min(pages.length-1,Math.max(0,i));
        const [heading,detail,items]=pages[index],last=index===pages.length-1;
        art.replaceChildren();
        for(const [icon,text] of items){
          const tile=el('div');tile.append(glyph(icon),el('span','',text));art.append(tile);
        }
        status.textContent='Step '+(index+1)+' of '+pages.length;
        title.textContent=heading;desc.textContent=detail;
        [...steps.children].forEach((b,j)=>b.setAttribute('aria-current',String(index===j)));
        prev.hidden=index===0;skip.hidden=last;edit.hidden=!last;
        next.textContent=last?'Finish':'Next';label(next,next.textContent);
        if(!body.contains(document.activeElement)||document.activeElement.hidden)next.focus();
      }
      body.append(art,steps,status,title,desc,nav);
      body.onkeydown=e=>{
        if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(index+(e.key==='ArrowLeft'?-1:1))}
      };
      show('Selah tour',body);go(0);
    }
