    (function dashboard(){
  if(!view||!overview)return;
  const demo=!source&&Array.isArray(window.selahSeries)&&window.selahSeries;
  const byId=id=>items.find(i=>i.id===id);
  const onHome=()=>current()===overview||current()?.virtual;
  const panel=el('div','sd'),switcher=el('div','sd-switch'),jump=el('div','sd-jump');
  view.before(panel); actions.before(switcher); toolbar.after(jump);
  const text=n=>n?.textContent.trim()||'';
  const translate=s=>typeof window._==='function'?window._(s):s;
  const muted=s=>el('div','sd-muted',s);
  const strong=s=>el('b','',s||'—');
  const wrap=(cls,...parts)=>{const n=el('div',cls);n.append(...parts.filter(Boolean));return n};
  const box=()=>wrap('sd-card');
  function shortcut(id,name,icon='arrow-right'){
    const entry=byId(id);
    if(!entry&&id!=='detail')return;
    const a=el('a','sd-go',name||entry.name);
    label(a,name||entry.name);
    a.href=entry?entry.a.getAttribute('href'):subURL('detail');
    if(entry===overview)a.href=subURL('home');
    a.append(glyph(icon));
    a.onclick=e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      if(dlg.open)dlg.close();
      if(entry&&!basic.has(id)&&!prefs.pins.includes(id)){prefs.advanced=true;save()}
    };
    return a;
  }
  function select(title,options,value,change){
    const field=el('select','sd-select');label(field,title);
    for(const [v,s] of options)field.add(new Option(s,v));
    field.value=value;field.onchange=()=>change(field.value);return field;
  }
  const head=(s,...parts)=>wrap('sd-head',el('div','sd-title',s),...parts);
  const badge=icon=>wrap('sd-badge',glyph(icon));
  const rows=table=>[...table?.querySelectorAll('tr,.tr')||[]].map(r=>[...r.querySelectorAll('td,.td')]).filter(r=>r.length>1);
  const ipPattern=/\b(?:\d{1,3}\.){3}\d{1,3}\b/;
  const macPattern=/^(?:[a-f\d]{2}:){5}[a-f\d]{2}/i;
  function clients(shown){
    const leases=view.querySelector('#status_leases'),wifi=view.querySelector('#wifi_assoclist_table');
    const hasWifi=!!wifi&&shown(wifi.closest('.cbi-section')),hasLeases=!!leases&&shown(leases.closest('.cbi-section'));
    const hosts=new Map();
    for(const row of rows(hasLeases?leases:null)){
      const i=row.findIndex(c=>macPattern.test(text(c)));
      if(i<2)continue;
      const mac=text(row[i]).slice(0,17).toUpperCase(),name=text(row[i-2]);
      hosts.set(mac,{mac,name:name==='-'?'':name,ip:text(row[i-1]),lease:true});
    }
    const stations=[];
    for(const row of rows(hasWifi?wifi:null)){
      const network=row[0].querySelector('[data-ifname]'),mac=text(row[1]).toUpperCase();
      if(!network||!macPattern.test(mac))continue;
      const hint=text(row[2]),info=row[3]?.querySelector('[data-signal]')?.dataset;
      const d=hosts.get(mac)||{mac};
      d.joined=true;
      stations.push({...d,name:d.name||hint.replace(/\s*\(.*/, '').replace(/^\?$/,''),
        ip:d.ip||hint.match(ipPattern)?.[0],ssid:network.dataset.ssid,radio:network.dataset.ifname,
        signal:Number(info?.signal)||null,noise:Number(info?.noise)||null,
        rate:row[4]?[...row[4].children].map(text).filter(Boolean).join(' / ')||text(row[4]):''});
    }
    return {stations,all:[...stations,...[...hosts.values()].filter(h=>!h.joined)],hasWifi,hasLeases};
  }
  // Observe completed native status renders. Never schedule a polling job or call a station scan.
  async function snapshot(){
    const sections=[...view.querySelectorAll('.cbi-section')];
    const section=name=>sections.find(s=>text(s.querySelector('.cbi-title h3')?.firstChild)===translate(name));
    const shown=s=>s?.querySelector('.cbi-title')?.nextElementSibling?.style.display!=='none'&&!s?.querySelector('.cbi-title')?.nextElementSibling?.hidden;
    const system=section('System');
    if(!system||!system.querySelector('table')||!shown(system))return;
    const fields=new Map(rows(system).map(r=>[text(r[0]),text(r[1])]));
    const value=key=>fields.get(translate(key));
    const bars=[];
    for(const [name,idx,title,icon] of [['Memory',1,'Memory','memory-stick'],['Storage',0,'Storage','hard-drive'],['Network',0,'Connections','network']]){
      const s=section(name),bar=s?.querySelectorAll('.cbi-progressbar')[idx];
      if(bar&&shown(s))bars.push({title,icon,detail:bar.title.replace(/\s*\(\d+%\)$/,''),pct:parseFloat(bar.firstElementChild.style.width)||0});
    }
    const net=section('Network'),wireless=section('Wireless');
    const allow=s=>!!s?.querySelector('.network-status-table')&&shown(s);
    const d={model:value('Model'),version:value('Firmware Version')?.split(' / ')[0],uptime:value('Uptime'),
      load:value('Load Average'),hostname:value('Hostname'),bars,wans:[],radios:[],...clients(shown)};
    if(!allow(net)&&!allow(wireless))return d;
    const cache=await window.L.require('network');
    if(allow(net)){
      const links=(await Promise.all([cache.getWANNetworks(),cache.getWAN6Networks()])).flat();
      d.checked=true;d.source=net.querySelector('.network-status-table');
      for(const link of links){
        const dev=link.getL3Device();
        if(!dev||!link.isUp()||d.wans.some(x=>x.key===dev.getName()))continue;
        d.wans.push({key:dev.getName(),name:link.getName(),proto:link.getI18n(),
          rx:dev.getRXBytes(),tx:dev.getTXBytes()});
      }
    }
    if(allow(wireless)){
      const config=await window.L.require('uci').catch(()=>null);
      for(const w of await cache.getWifiNetworks()){
        if(!w)continue;
        const freq=Number(w.getFrequency()),id=w.getIfname();
        const band=freq>=5.925?'6 GHz':freq>=4?'5 GHz':freq>=2?'2.4 GHz':'';
        const radio=w.getWifiDeviceName?.();
        let width='';
        if(radio&&config?.get){
          const mode=config.get('wireless',radio,'htmode');
          const match=String(mode).match(/(?:HT|HE|EHT)(20|40|80\+80|80|160|320)[+-]?$/);
          if(match)width=match[1]+' MHz';
        }
        d.radios.push({id,band,width,ssid:w.getActiveSSID()||id,channel:w.getChannel(),security:w.getActiveEncryption(),
          disabled:w.isDisabled(),mode:w.getActiveMode(),members:d.stations.filter(c=>c.radio===id)});
      }
    }
    return d;
  }
  let state,previous,series=[],wanKey='',range=prefs.design.duration,frozen=null,layout='',filter='',group='all',sort='default';
  const wan=()=>state.wans.find(w=>w.key===wanKey);
  function sample(){
    const w=wan()||state.wans[0],time=Date.now();
    if(!w||wanKey!==w.key){series=[];previous=null;frozen=null;wanKey=w?.key||''}
    if(!w)return;
    if(demo){series=demo;return}
    if(previous&&previous.source===state.source)return;
    if(![w.rx,w.tx].every(Number.isFinite)){previous=null;series=[];return}
    const seconds=previous?(time-previous.time)/1000:0;
    if(previous&&seconds<.8&&seconds>=0)return;
    if(previous&&seconds<=20&&seconds>0&&w.rx>=previous.rx&&w.tx>=previous.tx){
      series.push({time,down:(w.rx-previous.rx)*8e-6/seconds,up:(w.tx-previous.tx)*8e-6/seconds});
      series=series.filter(p=>time-p.time<=900000).slice(-901);
    }else series=[];
    previous={time,source:state.source,...w};
  }
  function detailLine(key,value,copy=false){
    if(!value)return null;
    const line=wrap('sd-detail',muted(key),strong(value));
    if(copy)line.append(ib('copy','Copy '+key,async()=>{
      try{
        await navigator.clipboard.writeText(value);
        line.lastChild.replaceChildren(glyph('circle-check'));label(line.lastChild,'Copied');
      }catch{
        const range=document.createRange();range.selectNodeContents(line.querySelector('b'));
        const selection=getSelection();selection.removeAllRanges();selection.addRange(range);
        line.append(muted('Selected · Copy manually'));
      }
    }));
    return line;
  }
  const deviceKey='selah.v1.deviceLabels';
  const icons=[['monitor','Computer'],['laptop','Laptop'],['smartphone','Phone'],['microchip','IoT'],['tablet','Tablet'],['printer','Printer'],['tv','TV'],['gamepad-2','Console'],['camera','Camera'],['router','Router']];
  let labels={};
  try{
    const saved=JSON.parse(localStorage.getItem(deviceKey));
    if(saved&&typeof saved==='object'&&!Array.isArray(saved))labels=saved;
  }catch{}
  function original(d){
    const name=d.name||d.ip||d.mac;
    const alias=name.match(/^([^\s()]+)\s+\(([^()]+)\)$/);
    return alias&&alias[2].toLowerCase()===alias[1].toLowerCase()+'.lan'?alias[1]:name;
  }
  const displayName=d=>typeof labels[d.mac]?.name==='string'&&labels[d.mac].name||original(d);
  // Use the same visible Wi-Fi and lease records as the dashboard, in memory only.
  deviceProvider=()=>!layout||!onHome()?[]:state.all.map(d=>({
    name:displayName(d),names:[displayName(d),d.name,d.ip,d.mac],
    ip:d.ip,mac:d.mac,network:d.joined?d.ssid||'Wi-Fi':'DHCP lease only',
    open:()=>device(d).click()
  }));
  function defaultIcon(d){
    const s=original(d);
    return /iphone|phone|android/i.test(s)?'smartphone':/laptop|book/i.test(s)?'laptop':/esp|relay|iot/i.test(s)?'microchip':/printer/i.test(s)?'printer':'monitor';
  }
  function editDevice(d){
    const local=labels[d.mac],form=el('form','sd-editor'),name=el('input','sd-name');
    const info=el('label','sd-caption','Display name');info.htmlFor=name.id='sd-local-name';
    name.type='text';name.maxLength=40;name.autocomplete='off';name.placeholder=original(d);name.value=local?.name||'';
    const picker=wrap('sd-picker');picker.setAttribute('role','group');picker.setAttribute('aria-label','Device icon');
    let selected=local?.icon||defaultIcon(d);
    const mark=()=>{for(const icon of picker.children)icon.setAttribute('aria-pressed',String(icon.dataset.icon===selected))};
    for(const [key,title] of icons){
      const b=button('sd-pick',title,()=>{selected=key;mark()});
      b.dataset.icon=key;b.append(glyph(key),el('span','',title));picker.append(b);
    }
    mark();
    const submit=el('button','sd-save','Save label');submit.type='submit';
    function commit(reset){
      const next={...labels};
      if(reset)delete next[d.mac];
      else next[d.mac]={name:name.value.trim(),icon:selected};
      let persistent=true;
      try{localStorage.setItem(deviceKey,JSON.stringify(next))}catch{persistent=false}
      labels=next;dlg.close();refresh();
      notify(persistent?(reset?'Device label reset':'Device label saved in this browser'):'Browser storage unavailable. Changes last until reload.',persistent?'success':'warning');
    }
    form.onsubmit=e=>{e.preventDefault();commit(false)};
    const back=button('sd-secondary','Cancel editing',()=>device(d).click(),'Cancel');
    const footer=wrap('sd-actions',local&&button('sd-reset','Reset device label',()=>commit(true),'Reset'),back,submit);
    form.append(info,name,el('div','sd-caption','Icon'),picker,
      el('p','sl-note','Saved on this browser for '+d.mac+'. The router hostname and DHCP settings stay unchanged.'),footer);
    show('Customize device',form);name.focus();
  }
  const quality=n=>n>=-60?'Excellent':n>=-70?'Good':n>=-80?'Fair':'Weak';
  function device(d){
    const title=displayName(d);
    const icon=icons.find(([id])=>id===labels[d.mac]?.icon)?.[0]||defaultIcon(d);
    const row=button('sd-row',title,()=>{
      const change=button('sd-edit','Customize device',()=>editDevice(d));
      change.append(glyph('pencil'),el('span','','Customize'));
      const card=wrap('sd-info',wrap('sd-identity',badge(icon),strong(d.name||original(d)),change),detailLine('Network',d.joined?d.ssid:'DHCP lease only'),
        detailLine('IP address',d.ip,true),detailLine('MAC address',d.mac,true),
        detailLine('Signal',d.signal&&quality(d.signal)+' · '+d.signal+' dBm'),detailLine('Noise',d.noise&&d.noise+' dBm'),
        detailLine('RX / TX link rate',d.rate));
      const actions=wrap('sd-actions',shortcut('network/dhcp','DHCP settings'),shortcut('detail','Detailed view'));
      show(title,card,actions);
    });
    row.append(badge(icon),wrap('sd-grow',strong(title),muted(d.ip||d.mac)));
    if(d.joined){
      const bars=wrap('sd-signal',...Array.from({length:4},(_,i)=>el('i',d.signal&&d.signal>=[-100,-80,-70,-60][i]?'on':'')));
      label(bars,d.signal?quality(d.signal)+' · '+d.signal+' dBm':'Signal unknown');
      bars.dataset.level=d.signal?quality(d.signal):'';
      row.setAttribute('aria-description',[d.ip,d.ssid,bars.title].filter(Boolean).join(', '));
      if(layout==='devices')row.append(wrap('sd-rssi',strong(d.ssid),muted(d.signal?bars.title:'Wi-Fi')));
      row.append(bars);
    }else row.append(muted('Lease only'));
    row.append(glyph('chevron-right'));return row;
  }
  function radio(r){
    const row=button('sd-row sd-radio',r.ssid,()=>{
      const info=wrap('sd-info',detailLine('Interface',r.id),detailLine('Band',r.band),detailLine('Channel',r.channel),
        detailLine('Configured width',r.width||'Unavailable'),detailLine('Security',r.security||'Unavailable'),detailLine('Mode',r.mode==='Master'?'Access point':r.mode));
      show(r.ssid,info,wrap('sd-actions',shortcut('network/wireless','Manage Wi-Fi'),shortcut('status/channel_analysis','Channel analysis')),
        ...r.members.map(device));
    });
    const n=r.members.length;
    const security=r.security?.match(/WPA[0-9/]+/i)?.[0]||r.security||'';
    if(r.band==='5 GHz')row.classList.add('sd-high');
    const sub=r.disabled?'Disabled':[security,state.hasWifi?n+' device'+(n===1?'':'s'):null].filter(Boolean).join(' · ');
    const tuning=[r.channel?'Ch '+r.channel:null,r.width].filter(Boolean).join(' · ');
    row.append(badge('wifi'),wrap('sd-grow',strong(r.ssid),muted(sub)),wrap('sd-tuning',el('span','sd-chip',r.band||r.id),!r.disabled&&tuning&&muted(tuning)),glyph('chevron-right'));
    row.setAttribute('aria-description',[r.band,tuning,sub].filter(Boolean).join(', '));
    return row;
  }
  const rate=n=>Number.isFinite(n)?Number(n.toFixed(n>=10?1:2)).toString():'—';
  const size=n=>Number.isFinite(n)?n>=1e9?(n/1e9).toFixed(2)+' GB':(n/1e6).toFixed(1)+' MB':'—';
  function draw(area,data){
    const last=data.at(-1),min=last?.time-range*1000;
    const points=data.filter(p=>p.time>=min);
    const digit=(label,icon)=>wrap('sd-speed',wrap('sd-flex',glyph(icon),el('span','',label)),strong('—'),el('small','','Mbps'));
    const down=digit('Download','arrow-down'),up=digit('Upload','arrow-up'),when=muted('');
    const rates=wrap('sd-rates',down,up,when);
    const oldPlot=area.querySelector('.sd-plot');
    area.replaceChildren(rates);
    if(!last){
      const empty=wrap('sd-blank',glyph('activity'),muted(wan()?'Waiting for the next WAN reading…':'No active WAN interface reported.'));
      if(wan())empty.classList.add('sl-loading');
      area.append(empty);
      return;
    }
    const max=Math.max(1,...points.map(p=>Math.max(p.down,p.up)));
    const step=10**Math.floor(Math.log10(max));
    const peak=Math.ceil(max/step*2)*step/2;
    const x=p=>100*(p.time-min)/(range*1000);
    const plot=wrap('sd-plot'),axis=wrap('sd-axis'),cursor=wrap('sd-cursor');
    const time=strong(''),downPoint=el('i','sd-dot'),upPoint=el('i','sd-dot sd-send');
    const rx=el('span'),tx=el('span'),tip=wrap('sd-tip',time,wrap('sd-flex',glyph('arrow-down'),rx),wrap('sd-flex',glyph('arrow-up'),tx));
    cursor.setAttribute('aria-hidden','true');cursor.append(downPoint,upPoint,tip);
    const formatTime=ms=>new Date(ms).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit',second:'2-digit'});
    const stamp=index=>{
      const p=points[index]||last;
      const seconds=Math.round((last.time-p.time)/1000);
      const ago=seconds>=60?Math.floor(seconds/60)+'m '+seconds%60+'s ago':seconds+'s ago';
      down.querySelector('b').textContent=rate(p.down);
      up.querySelector('b').textContent=rate(p.up);
      when.textContent=index==null?(frozen?'Paused':wan().key.toUpperCase()):p.time===last.time?'Latest':ago;
      cursor.hidden=index==null;cursor.style.left=x(p)+'%';
      if(index!=null){
        tip.classList.toggle('sd-flip',x(p)>50);
        time.textContent=formatTime(p.time);
        rx.textContent=rate(p.down)+' Mbps';tx.textContent=rate(p.up)+' Mbps';
        downPoint.style.top=(100-99.5*p.down/peak)+'%';upPoint.style.top=(100-99.5*p.up/peak)+'%';
      }
      plot.setAttribute('aria-valuenow',String(index??points.length-1));
      plot.setAttribute('aria-valuetext',when.textContent+', download '+rate(p.down)+', upload '+rate(p.up)+' Mbps');
    };
    for(let i=0;i<=4;i++){
      const grid=wrap('sd-gridline',el('span','',rate(peak*(4-i)/4)));
      grid.style.top=i*25+'%';plot.append(grid);
    }
    const svgNode=(tag,attrs)=>{
      const n=document.createElementNS('http://www.w3.org/2000/svg',tag);
      for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n;
    };
    const svg=svgNode('svg',{viewBox:'0 0 1000 200',preserveAspectRatio:'none','aria-hidden':'true'});
    for(const dir of ['down','up']){
      const color='var(--sd-'+dir+')';
      const grad=svgNode('linearGradient',{id:'sd-'+dir,x1:0,y1:0,x2:0,y2:1});
      for(const [offset,opacity] of [[0,.24],[1,.015]])grad.append(svgNode('stop',{offset,'stop-color':color,'stop-opacity':opacity}));
      svg.append(grad);
      const line=points.map(p=>[(x(p)*10).toFixed(2),(200-199*p[dir]/peak).toFixed(2)]);
      const path='M'+line.join(' L');
      svg.append(svgNode('path',{d:path+' V200 H'+line[0][0]+' Z',fill:'url(#sd-'+dir+')'}),
        svgNode('path',{d:path,stroke:color,fill:'none','stroke-linejoin':'round','stroke-width':2.3,'vector-effect':'non-scaling-stroke'}));
      if(points.length===1)svg.append(svgNode('circle',{cx:996,cy:line[0][1],r:4,fill:color}));
    }
    for(let i=5;i>=0;i--){
      const sec=i*range/5;
      axis.append(el('span','',!i?(frozen?'End':'Now'):sec%60?sec+'s':sec/60+'m'));
    }
    plot.append(svg,cursor);stamp(null);
    plot.tabIndex=0;plot.setAttribute('role','slider');label(plot,'Inspect traffic samples with the arrow keys');
    plot.setAttribute('aria-valuemin','0');plot.setAttribute('aria-valuemax',String(points.length-1));
    plot.onpointermove=plot.onpointerdown=e=>{
      const b=plot.getBoundingClientRect(),f=(e.clientX-b.left)/b.width*100;
      stamp(points.reduce((n,p,i)=>Math.abs(x(p)-f)<Math.abs(x(points[n])-f)?i:n,0));
    };
    plot.onkeydown=e=>{
      const i=Number(plot.getAttribute('aria-valuenow'));
      if(e.key==='Escape'){stamp(null);return}
      const dest={Home:0,End:points.length-1,ArrowLeft:i-1,ArrowDown:i-1,ArrowRight:i+1,ArrowUp:i+1}[e.key];
      if(dest!=null){e.preventDefault();stamp(Math.min(points.length-1,Math.max(0,dest)))}
    };
    plot.onpointerleave=e=>{if(e.pointerType!=='touch')stamp(null)};
    plot.onblur=()=>stamp(null);
    area.append(plot,axis);
    if(oldPlot&&!reduceMotion.matches&&!prefs.design.reduced&&svg.animate){
      svg.animate([{opacity:.55,transform:'translateX(3px)'},{opacity:1,transform:'none'}],{duration:180,easing:'ease-out'});
    }
  }
  let refresh=()=>{};
  function traffic(full){
    const card=box(),area=wrap('sd-area'),details=wrap('sd-actions');
    const duration=select('Traffic history',[[60,'1 min'],[300,'5 min'],[900,'15 min']],range,v=>{range=+v;replot()});
    const pause=ib('pause','Pause chart',()=>{frozen=frozen?null:series.slice();replot()});
    const tools=wrap('sd-flex',pause,duration);
    const headline=head('Network traffic',tools);
    if(!full)headline.firstChild.replaceChildren(shortcut('selah/traffic','Network traffic'));
    card.classList.add('sd-chart');
    card.append(headline,area);
    if(full)card.append(details);
    function replot(){
      pause.disabled=!series.length;pause.setAttribute('aria-pressed',String(!!frozen));
      pause.replaceChildren(glyph(frozen?'play':'pause'));label(pause,frozen?'Resume chart':'Pause chart');
      draw(area,frozen||series);
    }
    function paint(){
      if(!series.length||(!frozen&&!area.contains(document.activeElement)&&!area.querySelector('.sd-plot:hover .sd-cursor:not([hidden])')))replot();
      if(full){
        const w=wan();
        details.replaceChildren(muted('WAN interface · '+(w?.key||'—')),shortcut('status/realtime','LuCI graphs')||'');
        if(state.wans.length>1)details.prepend(select('WAN interface',state.wans.map(x=>[x.key,x.name]),wanKey,v=>{
          wanKey=v;series=[];previous=null;frozen=null;sample();paint();
        }));
      }
    }
    return {card,paint};
  }
  function mount(){
    panel.replaceChildren();panel.dataset.mode=layout;
    if(layout==='devices'){
      const card=box(),list=wrap('sd-list'),count=muted('');
      const q=el('input','sd-filter');q.type='search';q.placeholder='Name, address or network';q.value=filter;
      label(q,'Find a device');
      const groupSelect=select('Device group',[['all','All devices'],['wifi','Wi-Fi stations'],['leases','Lease only']],group,v=>{group=v;refresh()});
      const order=select('Sort devices',[['default','Wi-Fi first'],['name','By name'],['signal','Weakest signal']],sort,v=>{sort=v;refresh()});
      q.oninput=()=>{filter=q.value;refresh()};
      card.append(wrap('sd-filters',q,groupSelect,order),wrap('sd-actions',count,shortcut('network/dhcp','DHCP settings')),list);
      panel.append(card,muted('Wi-Fi stations are associated now. A lease alone does not confirm a connection.'));
      refresh=()=>{
        const visible=state.all.filter(d=>(group==='all'||(group==='wifi')===!!d.joined)&&
          [displayName(d),d.name,d.ip,d.mac,d.ssid].join(' ').toLowerCase().includes(filter.trim().toLowerCase()));
        if(sort==='name')visible.sort((a,b)=>displayName(a).localeCompare(displayName(b)));
        if(sort==='signal')visible.sort((a,b)=>(a.signal||0)-(b.signal||0));
        count.textContent=visible.length+' of '+state.all.length+' devices';
        list.replaceChildren(...visible.map(device));
        if(!visible.length){
          const clear=button('sd-secondary','Clear filters',()=>{
            q.value=filter='';groupSelect.value=group='all';refresh();q.focus();
          },'Clear filters');
          list.append(wrap('sd-blank',glyph('monitor-smartphone'),
            muted(state.all.length?'No matches for these filters.':'No devices reported. Check the Wi-Fi and DHCP sections in Detailed view.'),
            state.all.length?clear:shortcut('detail','Detailed view')));
        }
      };
    }else if(layout==='map'){
      const tree=wrap('sd-map'),branches=wrap('sd-branches');
      panel.append(tree);
      refresh=()=>{
        const root=button('sd-node','Router details',()=>show(state.model,detailLine('Hostname',state.hostname)||'',detailLine('Uptime',state.uptime)||'',shortcut('detail','Detailed view')));
        root.append(badge('router'),strong(state.model),muted(state.hostname));
        tree.replaceChildren(wrap('sd-uplink',glyph('globe'),strong(wan()?.name||'No active WAN'),shortcut('network/network','Interfaces')),root,branches);
        branches.replaceChildren();
        const branch=(heading,clients)=>{
          const card=box();card.append(heading,...clients.map(device));
          if(!clients.length)card.append(muted(state.hasWifi?'No associated stations':'Station data unavailable'));
          branches.append(card);
        };
        state.radios.forEach(r=>branch(radio(r),r.members));
        const other=state.stations.filter(d=>!state.radios.some(r=>r.id===d.radio));
        if(other.length)branch(head('Other stations'),other);
        if(!branches.childElementCount)branches.append(muted('No Wi-Fi networks reported.'));
        tree.append(shortcut('selah/devices','View all devices and leases'));
      };
    }else if(layout==='traffic'){
      const chart=traffic(true),usage=box();
      panel.append(chart.card,usage);
      refresh=()=>{
        chart.paint();
        const w=wan();
        usage.replaceChildren(head('Interface totals',shortcut('network/network','Interfaces')),
          wrap('sd-rates',wrap('',muted('Received'),strong(size(w?.rx))),wrap('',muted('Sent'),strong(size(w?.tx)))),
          muted('Counters can reset when the interface restarts. The graph keeps up to 15 minutes in this tab while visible.'));
      };
    }else{
      const hero=wrap('sd-card sd-hero'),radios=box(),devices=box(),resources=box(),chart=traffic(false);
      const blocks={hero,radios,traffic:chart.card,devices,resources};
      for(const key of optionalCards)if(!prefs.design.hidden.includes(key))blocks[key]=box();
      const shortcuts=wrap('sd-shortcuts');
      for(const [id,title,icon] of [['selah/map','Network map','workflow'],['network/diagnostics','Diagnostics','activity'],['network/dhcp','DHCP settings','network'],['system/flash','Backup & restore','hard-drive']]){
        const a=shortcut(id,title,icon);if(a)shortcuts.append(a);
      }
      blocks.shortcuts=shortcuts;
      arrange(prefs.design,id=>{
        const card=blocks[id];
        card.dataset.card=id;panel.append(card);return card;
      });
      refresh=()=>{
        const w=wan(),d=state;
        if(hero.isConnected){
          const status=el('span','sd-status'+(w?' ok':''),w?'WAN connected':d.checked?'No active WAN':'WAN unavailable');
          const headline=wrap('sd-model',strong(d.model),el('div','',d.version));
          hero.replaceChildren(status,headline,wrap('sd-facts',wrap('',muted('Uptime'),strong(d.uptime)),wrap('',muted('Protocol'),strong(w?.proto))));
        }
        if(radios.isConnected){
          radios.replaceChildren(head('Wi-Fi networks',shortcut('network/wireless','Manage')),...d.radios.map(radio));
          if(!d.radios.length)radios.append(muted('No Wi-Fi networks reported.'));
        }
        if(devices.isConnected){
          const name=head('Wi-Fi devices',shortcut('selah/devices','View all'));
          if(d.hasWifi)name.firstChild.append(el('span','sd-count',String(d.stations.length)));
          devices.replaceChildren(name,...d.stations.slice(0,4).map(device));
          if(!d.stations.length)devices.append(muted(d.hasWifi?'No associated stations':'Station data unavailable'));
        }
        if(resources.isConnected){
          const metrics=wrap('sd-metrics');
          if(d.load)metrics.append(wrap('sd-metric',wrap('sd-flex',glyph('cpu'),strong('Load average')),el('div','sd-load',d.load),muted('1, 5 and 15 minutes')));
          for(const b of d.bars){
            const fill=el('div');fill.style.width=Math.min(100,b.pct)+'%';
            metrics.append(wrap('sd-metric',wrap('sd-flex',glyph(b.icon),strong(b.title),el('span','',Math.round(b.pct)+'%')),wrap('sd-meter',fill),muted(b.detail)));
          }
          resources.replaceChildren(head('System resources',shortcut('system/system','System settings')),metrics);
        }
        if(blocks.totals){
          const metric=(icon,name,value)=>wrap('sw-value',wrap('sd-flex',glyph(icon),muted(name)),strong(size(value)));
          let breakdown;
          if(w&&Number.isFinite(w.rx)&&Number.isFinite(w.tx)&&w.rx+w.tx>0){
            const share=w.rx/(w.rx+w.tx)*100;
            const bar=wrap('sw-split');
            bar.style.setProperty('--received',share+'%');
            breakdown=wrap('sw-ratio',bar,wrap('sw-labels',muted(Math.round(share)+'% received'),muted((100-Math.round(share))+'% sent')));
          }
          blocks.totals.replaceChildren(head('WAN totals',shortcut('selah/traffic','Traffic')),
            w?wrap('sw-values',metric('arrow-down','Received',w.rx),metric('arrow-up','Sent',w.tx)):muted('No active WAN counters.'),
            breakdown,muted(w?(w.name||w.key)+' · Counters can reset on reconnect.':'Totals follow the selected WAN interface.'));
        }
        if(blocks.signals){
          const stations=d.stations.filter(v=>Number.isFinite(v.signal)).sort((a,b)=>a.signal-b.signal);
          blocks.signals.replaceChildren(head('Wi-Fi signal',shortcut('selah/devices','Devices')),
            muted(stations.length?'Weakest signals first':'No station signal data available.'));
          for(const s of stations.slice(0,4)){
            const row=device(s);
            row.querySelector('.sd-grow .sd-muted').textContent=(s.ssid||'Wi-Fi')+' · '+s.signal+' dBm';
            blocks.signals.append(row);
          }
        }
        if(blocks.leases){
          const hosts=[...new Map(d.all.filter(v=>v.lease).map(v=>[v.mac,v])).values()];
          blocks.leases.replaceChildren(head('DHCP leases',shortcut('network/dhcp','Manage')),
            muted(!d.hasLeases?'Lease information unavailable.':hosts.length+' leases · A lease can outlast a connection.'),
            ...hosts.slice(0,4).map(device));
        }
        if(chart.card.isConnected)chart.paint();
      };
    }
  }
  // Keep native fields and event handlers mounted, including every status action.
  let generation=0,frame=0,stale;
  const native=()=>{
    clearTimeout(stale);
    panel.hidden=true;panel.replaceChildren();view.classList.remove('sd-covered');
    layout='';refresh=()=>{};switcher.replaceChildren();
    if(onHome()&&subpage()==='detail')switcher.append(shortcut('status/overview','Dashboard','arrow-left'));
    else if(['network/wireless','network/dhcp'].includes(current()?.id))switcher.append(shortcut('selah/devices','Devices','monitor-smartphone'));
    else if(current()?.id==='network/network')switcher.append(shortcut('selah/traffic','Traffic','chart-spline'));
  };
  function indexSections(){
    const sections=[...view.querySelectorAll('.cbi-section h3, .cbi-section > legend, .cbi-map > h2')].filter(s=>s.getClientRects().length&&text(s));
    const names=sections.map(n=>text(n.firstChild)||text(n));
    if(names.length<3){jump.replaceChildren();return}
    if(jump.firstChild&&jump.firstChild._targets?.every((s,i)=>s===sections[i])&&jump.firstChild.length===names.length+1&&names.every((s,i)=>s===jump.firstChild.options[i+1].text))return;
    jump.replaceChildren(select('Jump to section',[['','Jump to section…'],...names.map((s,i)=>[i,s])],'',v=>{
      if(v==='')return;
      const target=sections[Number(v)];
      target.scrollIntoView({block:'center'});jump.firstChild.value='';
      if(!reduceMotion.matches&&!prefs.design.reduced)target.closest('.cbi-section')?.animate?.([{outline:'2px solid var(--green)'},{outline:'2px solid transparent'}],1000);
    }));
    jump.firstChild._targets=sections;
  }
  async function renderPanel(){
    const token=++generation;
    if(document.hidden)return;
    if(!onHome()||subpage()==='detail'){
      const pageKey=body.dataset.page+'/'+subpage();
      if(!panel.hidden||switcher.dataset.page!==pageKey)native();
      switcher.dataset.page=pageKey;
      indexSections();return;
    }
    jump.replaceChildren();
    try{
      const d=await snapshot();
      if(token!==generation||document.hidden||!onHome()||subpage()==='detail')return;
      if(!d){
        native();
        if(subpage()&&view.querySelector('.cbi-title'))switcher.append(muted('Show System in the stock overview for dashboard access.'));
        return;
      }
      state=d;if(d.model&&d.model!=='?')routerModel=d.model;sample();
      const mode=subpage()||'home';
      if(layout!==mode){
        layout=mode;frozen=null;mount();refreshSearch?.();
        if(!reduceMotion.matches&&!prefs.design.reduced)
          panel.animate?.([{opacity:.72,transform:'translateY(4px)'},{opacity:1,transform:'none'}],150);
        switcher.replaceChildren(shortcut(mode==='home'?'detail':'status/overview',mode==='home'?'Detailed view':'Overview',mode==='home'?'list-tree':'arrow-left'));
      }
      const focus=panel.contains(document.activeElement)&&document.activeElement;
      const restore=focus?.getAttribute?.('aria-label');
      refresh();
      panel.hidden=false;view.classList.add('sd-covered');
      if(restore&&!focus.isConnected)[...panel.querySelectorAll('[aria-label]')].find(n=>n.getAttribute('aria-label')===restore)?.focus({preventScroll:true});
      clearTimeout(stale);
      // Return to the native status display if LuCI stops refreshing.
      if(!demo&&!isPaused())stale=setTimeout(()=>{if(!isPaused())native()},Math.max(30000,(Number(window.L?.env?.pollinterval)||5)*5000));
    }catch{if(token===generation)native()}
  }
  function queue(){
    if(!document.hidden&&!frame)frame=requestAnimationFrame(()=>{frame=0;renderPanel()});
  }
  refreshDesign=(durationChanged,layoutChanged)=>{
    if(durationChanged)range=prefs.design.duration;
    if((layout==='home'&&(durationChanged||layoutChanged))||(layout==='traffic'&&durationChanged)){
      mount();refresh();
    }
  };
  const observer=new MutationObserver(queue);
  function start(){
    observer.observe(view,{childList:true,subtree:true});queue();
  }
  function sleep(){
    ++generation;clearTimeout(stale);observer.disconnect();cancelAnimationFrame(frame);frame=0;
    previous=null;
  }
  window.addEventListener('hashchange',()=>{
    if(dlg.open)dlg.close();
    if(!onHome()||subpage()==='detail')native();
    if(onHome())window.scrollTo(0,0);queue();
  });
  const isPaused=()=>!!header.querySelector('#indicators [data-indicator="poll-status"][data-style="inactive"]');
  document.addEventListener('poll-stop',()=>{clearTimeout(stale);previous=null});
  document.addEventListener('poll-start',()=>{if(onHome())queue()});
  window.addEventListener('pagehide',sleep);
  window.addEventListener('pageshow',start);
  document.addEventListener('visibilitychange',()=>document.hidden?sleep():start());
  native();start();
    })();
