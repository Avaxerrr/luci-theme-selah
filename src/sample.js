// Offline fixtures. Excluded from the installable theme.
const uiMock=L.require;
const samplePoll=document.querySelector('#indicators [data-indicator="poll-status"]');
samplePoll.onclick=()=>{
  const pause=samplePoll.dataset.style==='active';
  samplePoll.firstChild.data=pause?'Paused':'Refreshing';
  samplePoll.dataset.style=pause?'inactive':'active';
  document.dispatchEvent(new Event(pause?'poll-stop':'poll-start'));
};
window.addEventListener('load',()=>{
  const tools=document.querySelector('.sl-tools'),bar=document.querySelector('#previewbar');
  if(!tools||!bar)return;
  bar.style.margin='0 7px 0 0';
  tools.prepend(bar);
  const size=()=>{
    if(innerWidth<880){
      document.querySelector('.sl-bar').after(bar);
      bar.style.margin='-5px 0 12px';
    }else{
      tools.prepend(bar);bar.style.margin='0 7px 0 0';
    }
  };
  size();window.addEventListener('resize',size);
});
const demoWan={
  getName:()=>'wan',isUp:()=>true,getI18n:()=>'DHCP client',getProtocol:()=>'dhcp',
  getL3Device:()=>({getName:()=>'wan',getRXBytes:()=>12400000000,getTXBytes:()=>2340000000})
};
L.require=async id=>id==='rpc'?{declare:()=>async()=>({model:'ASUS RT-AX52'})}:id==='uci'?{get:(config,key,option)=>option==='htmode'?(key==='radio1'?'HE80':'HE20'):null}:id!=='network'?uiMock(id):{
  getWANNetworks:async()=>[demoWan],getWAN6Networks:async()=>[],
  getWifiNetworks:async()=>[0,1].map(i=>({
    getActiveSSID:()=>i?'Home 5G':'Home',getIfname:()=>'phy'+i+'-ap0',getWifiDeviceName:()=>'radio'+i,
    getActiveEncryption:()=>i?'WPA3 SAE':'WPA2 PSK',getActiveMode:()=>'Master',
    isDisabled:()=>false,getFrequency:()=>i?5.18:2.437,getChannel:()=>i?36:6
  }))
};
window.selahSeries=Array.from({length:181},(_,i)=>{
 const t=(i-180)/3;
 const bell=(a,w)=>Math.exp(-((t+a)**2)/w);
 const down=54+62*bell(51,7)+145*bell(36,32)+82*bell(29,4)+189*bell(7,23)+116*bell(0,15);
 return {time:Date.now()+t*5000,down:down*(1+.047*Math.sin(5*t)) + 9*Math.cos(t*2),up:down*.32+7*Math.sin(t*1.3)+4*Math.cos(t*4)};
});
