from html import escape as e
def section(title,inner):
    return '<div class="cbi-section"><h3>'+e(title)+'</h3>'+inner+'</div>'
def btn(t,kind=''):
    return '<button type="button" class="btn cbi-button '+('cbi-button-'+kind if kind else '')+'" disabled>'+e(t)+'</button>'
def cells(rows,heads=''):
    def row(a,tag,klass):
        return '<tr class="tr">'+''.join(f'<{tag} class="{klass} left">'+x+f'</{tag}>' for x in a)+'</tr>'
    return '<table class="table">'+(row(heads.split('|'),'th','th') if heads else '')+''.join(row(a.split('|') if isinstance(a,str) else a,'td','td') for a in rows)+'</table>'
def fields(spec):
    content=''
    for line in spec.split(';'):
        label,v=line.split(':',1)
        if '/' in v and not v.startswith('/'):
            ctrl='<select>'+''.join('<option>'+e(x)+'</option>' for x in v.split('/'))+'</select>'
        elif v in ['on','off']:ctrl='<input type="checkbox" '+('checked' if v=='on' else '')+'>'
        else:ctrl='<input type="text" value="'+e(v)+'" readonly>'
        content+='<div class="cbi-value"><label class="cbi-value-title">'+e(label)+'</label><div class="cbi-value-field">'+ctrl+'</div></div>'
    return content
def tabs(spec):
    return '<ul class="cbi-tabmenu">'+''.join('<li class="'+('cbi-tab' if not i else 'cbi-tab-disabled')+'"><a href="#" data-switch="'+str(i)+'">'+t+'</a></li>' for i,t in enumerate(spec))+'</ul>'+''.join('<div class="pane" '+('hidden' if i else '')+'>'+s+'</div>' for i,s in enumerate(spec.values()))
def displayTable(title,heads,*rows):
    return section(title,cells(rows,heads))
def status(t,html):
    return '<div class="cbi-section"><div class="cbi-title"><h3 style="display:flex;justify-content:space-between">'+t+'<span role="button" tabindex="0" class="label" data-indicator="poll-status">Hide</span></h3></div><div>'+html+'</div></div>'
def bar(n,details):
    return '<div class="cbi-progressbar" title="'+e(details)+'"><div style="width:'+str(n)+'%"></div></div>'
def graph(n):
    line=' '.join(f'{i*16},{160-((i*31+n*7)%39)-abs((i*9+n*31)%146-73)}' for i in range(51))
    return '<svg viewBox="0 0 800 170" width="100%" aria-label="Sample plot"><polyline points="'+line+'" fill="none" stroke="var(--green)" stroke-width="2"/></svg>'
actions='<div class="cbi-page-actions">'+btn('Save & Apply','apply')+' '+btn('Save','save')+' '+btn('Reset','reset')+'</div>'
overview=status('System',cells(['Hostname|OpenWrt','Model|ASUS RT-AX52','Architecture|ARMv8 Processor','Target Platform|mediatek/filogic','Firmware Version|OpenWrt 25.12.6 / LuCI 26.288','Local Time|18:42:56 · UTC','Uptime|3d 14h 26m','Load Average|0.12, 0.08, 0.10']))
overview+=status('Memory',cells([['Total available',bar(57,'146 MiB of 256 MiB')],['Used',bar(43,'110 MiB of 256 MiB')]]))
overview+=status('Storage',cells([['Disk space',bar(21,'21 MiB of 100 MiB')]]))
overview+=status('Network','<div class="network-status-table">IPv4 Upstream · DHCP client · WAN</div>'+cells([['Active Connections',bar(7,'1,147 / 16,384')]]))
clock='<div class="cbi-value"><label class="cbi-value-title">Local Time</label><div class="cbi-value-field"><input readonly type="text" id="localtime" value="May 12, 2026, 2:30:00 PM UTC"><br><span class="control-group">'+btn('Sync with browser','apply')+' '+btn('Sync with NTP-Server','apply')+'</span></div></div>'
keys='<div class="cbi-dynlist"><div class="add-item"><input class="cbi-input-text" type="text" placeholder="Paste or drag SSH key file…" disabled>'+btn('Add key')+'</div></div>'
def rule(match,action):
    def badges(labels):
        return ''.join('<span class="ifacebadge">'+label+'</span>' for label in labels)
    return '<tr class="tr"><td class="td" style="width:60%">'+badges(match)+'</td><td class="td" style="width:40%">'+badges([action])+'</td></tr>'
rules='<div class="nft-chain cbi-section"><h4>Rule container chain “input_wan”</h4><table class="nft-rules table cbi-section-table"><tr class="tr table-titles"><th class="th" style="width:60%">Rule matches</th><th class="th" style="width:40%">Rule actions</th></tr>'
rules+=rule(['#','403 B','<em>Address family</em> is <strong>IPv4</strong>','<em>UDP destination port</em> is <strong>68</strong>'],'Accept packet')
rules+=rule(['#','10.4 MB','<em>ICMPv6 type</em> in set <div class="nft-set cbi-tooltip-container">{ <span class="nft-set-items"><strong>destination-unreachable, time-exceeded, echo-request, echo-reply, nd-router-solicit, nd-router-advert</strong></span> }</div>','At most <strong>1000 packets per second</strong>, burst of <strong>5 packets</strong>'],'Accept packet')
rules+=rule(['<em>Any packet</em>'],'Continue in <strong>reject_from_wan</strong>')+'</table></div>'
leases=[];stations=[]
for i,(name,ip,signal) in enumerate([('Desktop PC',131,-49),('Laptop',132,-61),('iPhone',133,-58),('Garden relay',134,-47),('Printer',135,None)]):
    mac='02:00:00:00:01:0'+str(i)
    leases.append([name,'192.168.42.'+str(ip),mac,'1h 28m'])
    if signal:
        r=int(i<3)
        ssid=['Home','Home 5G'][r]
        stations.append([f'<span data-ifname="phy{r}-ap0" data-ssid="{ssid}">{ssid}</span>',mac,name,f'<span data-signal="{signal}" data-noise="-94">{signal} dBm</span>','120 / 180 Mbit/s'])
overview+=status('Active DHCP Leases',cells(leases,'Hostname|IPv4 address|MAC|Lease time remaining').replace('<table ','<table id="status_leases" '))
overview+=status('Wireless','<div class="network-status-table">'+cells(['Home|2.4 GHz|Channel 6','Home 5G|5 GHz|Channel 36'],'SSID|Band|Channel')+'</div>'+cells(stations,'Network|MAC|Host|Signal|RX / TX').replace('<table ','<table id="wifi_assoclist_table" '))
pages={
'admin_status/index':overview,
'status/routes':displayTable('Active IPv4 Routes','Network|Target|Gateway|Metric','wan|0.0.0.0/0|192.0.2.1|0','lan|192.168.42.0/24|On link|0')+displayTable('Active IPv6 Routes','Network|Target|Gateway','lan|fd00::/64|On link'),
'status/nftables':displayTable('Table inet fw4','Chain|Type|Hook|Policy','input|filter|input|drop','forward|filter|forward|drop','output|filter|output|accept')+rules,
'status/syslog':section('System Log', '<pre>18:42:38 daemon.info dnsmasq  DHCP lease renewed\n18:42:40 daemon.notice netifd  Interface wan is up</pre>'),
'status/dmesg':section('Kernel Log','<pre>[    0.00] Booting Linux\n[   12.85] Ethernet link up · 1000 Mbps</pre>'),
'status/processes':displayTable('Running processes','PID|Owner|Command|CPU|Memory','1|root|procd|0%|0.6%','1221|dnsmasq|dnsmasq|0.2%|1.2%','1452|root|uhttpd|0%|0.8%'),
'status/channel_analysis':section('Channel analysis',tabs({'2.4 GHz':cells(['1|Home|−62 dBm','6|Nearby AP|−80 dBm'],'Channel|SSID|Signal'),'5 GHz':cells(['36|Home 5G|−50 dBm'],'Channel|SSID|Signal')})),
'system/system':section('System properties',tabs({'General Settings':clock+fields('Hostname:OpenWrt;Timezone:UTC/London'),'Logging':fields('System log buffer size:128;External system log server:'),'Time Synchronization':fields('Enable NTP client:on;Provide NTP server:off'),'Language and Style':fields('Language:Auto/English;Design:Selah/Bootstrap/BootstrapDark/BootstrapLight')})),
'system/password':section('Router Password','<p>Credential fields are unavailable in this offline preview.</p>'+fields('Password:••••••••;Confirmation:••••••••')),
'system/dropbear':section('Dropbear instance',fields('Interface:LAN/Unspecified;Port:22;Password authentication:on;Allow root logins with password:on')),
'system/sshkeys':section('SSH-Keys','<p>No public keys present yet.</p>'+keys),
'system/uhttpd':section('HTTP(S) Access',fields('HTTP listeners:0.0.0.0:80;HTTPS listeners:0.0.0.0:443;Redirect to HTTPS:off')),
'system/repokeys':section('Repository public keys',fields('Key file:OpenWrt release key')+btn('Upload key')),
'package-manager':section('Software',bar(21,'79 MiB free')+fields('Filter:luci')+btn('Update lists','action'))+displayTable('Installed packages','Name|Version|Description','luci-base|26.288|LuCI core','luci-theme-bootstrap|26.288|Bootstrap theme'),
'system/startup':section('Startup',tabs({'Initscripts':cells(['19|dnsmasq|Enabled','50|uhttpd|Enabled','95|done|Enabled'],'Start priority|Service|Status'),'Local Startup':'<pre>exit 0</pre>'})),
'system/crontab':section('Scheduled Tasks','<textarea rows="7" readonly># minute hour day month weekday command</textarea>'),
'attendedsysupgrade/overview':section('Attended Sysupgrade',cells(['Current version|OpenWrt 25.12.6','Target|mediatek/filogic','Profile|asus_rt-ax52'])+btn('Search for updates','action')),
'attendedsysupgrade/configuration':section('Configuration',fields('Server URL:sysupgrade.openwrt.org;Advanced mode:off;Show overview notification:on')),
'system/leds':section('LED Configuration',fields('Name:Power;LED:green:power;Trigger:Default On/Heartbeat/None')),
'system/flash':section('Backup / Restore',tabs({'Actions':fields('Archive format:tar.gz')+btn('Generate archive','action')+' '+btn('Upload archive'),'Configuration':'<pre># Additional files to include in backups</pre>'}))+section('Flash new firmware image',btn('Flash image','action')),
'system/reboot':section('Reboot','<p>Rebooting interrupts access to the network.</p>'+btn('Perform reboot','negative')),
'network/interfaces':section('Network',tabs({'Interfaces':cells(['LAN|Static address|192.168.42.1/24','WAN|DHCP client|192.0.2.10/24','WAN6|DHCPv6 client|2001:db8::2'],'Interface|Protocol|Address'),'Devices':cells(['br-lan|Bridge','wan|Ethernet adapter'],'Device|Type'),'Global network options':fields('IPv6 ULA prefix:fd00::;Packet steering:Enabled/Disabled')}))+section('LAN · Device settings',tabs({'General Settings':fields('Device:br-lan;Type:Bridge/Ethernet;IPv4 address:192.168.42.1'),'DHCP Server':fields('Ignore interface:off;Start:100;Limit:150;Lease time:12h'),'Bridge VLAN filtering':fields('Enable VLAN filtering:off')+cells(['1|Untagged|Untagged'],'VLAN ID|LAN 1|LAN 2'),'IPv6 Settings':fields('IPv6 assignment length:60;IPv6 suffix:::1;RA-Service:Server/Disabled')}))+section('WAN · Interface settings',tabs({'General Settings':fields('Protocol:DHCP client/Static address/PPPoE'),'Advanced Settings':fields('Use DNS servers advertised by peer:off;Use custom DNS servers:1.1.1.1;Override MTU:1500')})),
'network/wireless':displayTable('Wireless Overview','Radio|Mode|SSID|Channel','radio0|Access Point|Home|6','radio1|Access Point|Home 5G|36')+section('Device Configuration',tabs({'General Setup':fields('ESSID:Home 5G;Mode:AX/AC/N;Channel:36/40/44/48;Width:80 MHz/40 MHz/20 MHz;Maximum transmit power:Auto;Hide ESSID:off;WMM Mode:on'),'Advanced Settings':fields('Country code:PH;Beacon interval:100;Isolate clients:off'),'Wireless Security':fields('Encryption:WPA3-SAE/WPA2-PSK;Key:••••••••'),'MAC-Filter':fields('MAC address filter:Disabled/Allow listed only')})),
'network/routes':section('Routing',tabs({'Static IPv4 Routes':fields('Interface:LAN/WAN;Target:192.0.2.0;Netmask:255.255.255.0;Gateway:192.168.42.2'),'Static IPv6 Routes':fields('Interface:WAN6/LAN;Target:2001:db8::;Gateway:fe80::1'),'IPv4 Rules':fields('Priority:100;Lookup table:main'),'IPv6 Rules':fields('Priority:100;Lookup table:main')})),
'network/dhcp':section('DHCP',tabs({'General':fields('Authoritative:on;Lease file:/tmp/dhcp.leases'),'Devices & Ports':fields('Listen interfaces:LAN/WAN'),'Log Files':fields('Log DHCP requests:off'),'Relay':fields('Interface:lan;Local address:192.168.42.1')}))+displayTable('Static Leases','Hostname|IPv4 address','garden-relay|192.168.42.134'),
'network/dns':section('DNS',tabs({'General':fields('Local domain:lan;Domain required:on'),'Cache':fields('DNS cache size:1000'),'DNS Records':fields('Hostname:router.lan;Address:192.168.42.1'),'DNSSEC':fields('Enable DNSSEC:off'),'Forwards':fields('DNS forwardings:1.1.1.2'),'Filter':fields('Filter private addresses:on')})),
'network/diagnostics':section('Diagnostics',fields('Address:openwrt.org')+' '.join(btn(t,'action') for t in ['Ping','Traceroute','NSLookup'])),
'firewall/zones':section('General Settings',fields('Enable SYN-flood protection:on;Input:Reject/Accept/Drop;Output:Accept/Reject/Drop;Forward:Reject/Accept/Drop'))+displayTable('Zones','Zone|Input|Output|Forward','lan|Accept|Accept|Accept','wan|Reject|Accept|Reject'),
'firewall/forwards':section('Port Forwards',fields('Name:Example;Protocol:TCP/UDP;Source zone:wan/lan;External port:8443;Destination zone:lan/wan;Internal IP address:192.168.42.150;Internal port:443;Enable:off')),
'firewall/rules':displayTable('Traffic Rules','Name|Protocol|Action','Allow-DHCP-Renew|UDP|Accept','Allow-Ping|ICMP|Accept')+section('Time restrictions',fields('Start time:09:00;Stop time:17:00')),
'firewall/snats':section('NAT Rules',fields('Name:Example;Protocol:TCP/UDP;Outbound zone:wan/lan;Action:MASQUERADE/SNAT;Enable:off')),
'firewall/ipsets':section('IP Sets',fields('Name:Example;Family:IPv4/IPv6;Packet field:Source IP/Destination IP'))}
for j,t in enumerate(['load','bandwidth','wireless','connections']):
    pages['status/'+t]=section(['System load','Bandwidth · WAN','Wireless · radio1','Connections'][j],graph(j)+cells(['Average|'+['0.12','12 Mbps','−54 dBm','82'][j]]))

def data(p):
    mime={'.woff2':'font/woff2','.svg':'image/svg+xml'}[p.suffix]
    return 'data:'+mime+';base64,'+base64.b64encode(p.read_bytes()).decode()
bootstrap=fixtures/'www/luci-static/bootstrap'
css=versioned(bootstrap/'cascade.css')+'\n@media(max-width:854px){'+versioned(bootstrap/'mobile.css')+'}\n'+re.sub(r'url\("?([\w/.-]+\.(?:svg|woff2))"?\)',lambda m:'url('+data(media/m[1])+')',skin)
# Only the local fixture uses hash routes, preview navigation and synthetic values.
html='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none';img-src data:;style-src 'unsafe-inline';font-src data:;script-src 'unsafe-inline';connect-src 'none';form-action 'none';base-uri 'none'">
<title>Selah v'''+version+''' · Offline LuCI preview</title><style>'''+css+'''
[hidden]{display:none!important}#previewbar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:0 0 22px;color:var(--faint);font-size:12px}#previewbar b{color:var(--ink);font-size:16px}#previewbar button{margin-left:auto}#previewbar button,#previewbar a{font:650 12px var(--font-sans);padding:7px 10px;background:var(--card);color:var(--green);border:1px solid var(--rule);border-radius:9px;cursor:pointer}
#previewbar b+span{margin-right:auto}.modal.login button{cursor:pointer}#tabmenu:empty{display:none}
</style></head><body><header><a class="brand" href="#/admin/status/overview">OpenWrt</a><ul id="topmenu" class="nav">'''
for group in ['status','system','network']:
    html+='<li class="dropdown"><a class="menu" href="#">'+group.title()+'</a><ul class="dropdown-menu">'
    for p in parents:
        if p.split('/')[1]==group:html+=f'<li><a href="#/{p}">'+e(allroutes[p]['title'])+'</a></li>'
    html+='</ul></li>'
html+='''<li><a href="#/admin/logout">Log out</a></li></ul><div id="indicators"><span data-indicator="poll-status" data-clickable="true" data-style="active">Refreshing</span></div></header>
<div id="maincontent" class="container"><div id="previewbar"><span>Offline preview · Sample data</span></div>
<div id="tabmenu"></div><div id="view"></div></div><footer><span>Powered by <a>LuCI (26.288 · offline sample)</a> / <a>OpenWrt 25.12.6 (sample)</a></span></footer>
<div id="modal_overlay"><div class="modal" role="dialog"><h4>Authorization Required</h4><form class="cbi-map"><div class="cbi-section"><div class="cbi-section-node">'''+fields('Username:root;Password:••••••••••')+'''</div></div></form><p>Offline demo · No credentials required</p><button class="btn cbi-button-positive important" id="enter">Enter preview</button></div></div>'''
previews={}
for parent,leaves in parents.items():
    for p in leaves:
        v=allroutes[p]['action']['path']
        sub='' if len(leaves)==1 else '<ul class="tabs">'+''.join('<li class="'+('active' if q==p else '')+'"><a href="#/'+q+'">'+e(allroutes[q]['title'])+'</a></li>' for q in leaves)+'</ul>'
        h='' if v=='admin_status/index' else '<h2>'+e(allroutes[parent]['title'])+'</h2>'
        bottom=actions if v.startswith(('network/','system/','firewall/')) and v not in ['network/diagnostics','system/flash','system/reboot'] else ''
        previews[p]=[sub,h+pages[v]+bottom]
html+='<script>const samples='+json.dumps(previews)+';const menus='+json.dumps(parents)+';'+'''
const $=s=>document.querySelector(s)
function render(){
 const path=location.hash.slice(2).split('?')[0]
 const login=['login','admin/logout'].includes(path)
 const id=Object.hasOwn(menus,path)?menus[path][0]:Object.hasOwn(samples,path)?path:'admin/status/overview'
 document.body.dataset.page=id.replaceAll('/','-')
 $('#tabmenu').innerHTML=samples[id][0]
 $('#view').innerHTML=samples[id][1]
 document.querySelector('.sample-notice')?.remove()
 document.querySelector('.sample-title')?.remove()
 if(id==='admin/status/overview'&&!login){
   $('#view').insertAdjacentHTML('beforebegin','<h2 class="sample-title">Status</h2>')
   if(!window.sampleDismissed){
     $('#maincontent').insertAdjacentHTML('afterbegin','<div class="sample-notice alert-message notice" style="display:flex"><div><h4>New Firmware Available</h4><p>A new stable version of OpenWrt is available.</p><table class="table"><tr class="tr"><th class="th"></th><th class="th">Current</th><th class="th">Available</th></tr><tr class="tr"><td class="td">Firmware Version</td><td class="td">25.12.6</td><td class="td">25.12.7</td></tr><tr class="tr"><td class="td">Revision</td><td class="td">r33311-981c978eff</td><td class="td">r33553-be3d18fc70</td></tr><tr class="tr"><td class="td">Kernel Version</td><td class="td">6.12.112</td><td class="td">6.12.122</td></tr></table><p><a href="#/admin/system/attendedsysupgrade">Attended Sysupgrade</a> and <a href="https://openwrt.org/releases/25.12/notes-25.12.7">release notes</a></p></div><div><button class="btn">Dismiss</button></div></div>')
     $('.sample-notice button').onclick=()=>{window.sampleDismissed=true;$('.sample-notice').remove()}
   }
 }
 $('#modal_overlay .modal').classList.toggle('login',login)
 document.body.classList.toggle('modal-overlay-active',login)
 document.querySelector('header').inert=login
 $('#maincontent').inert=login
 window.scrollTo(0,0)
}
window.onhashchange=render
$('#enter').onclick=()=>location.hash='/admin/status/overview'
document.addEventListener('click',ev=>{
 let a=ev.target.closest('a.menu')
 if(a){ev.preventDefault();a.focus();return}
 if(ev.target.closest('#topmenu a'))document.activeElement.blur()
 let el=ev.target.closest('[data-indicator]')
 if(el?.closest('.cbi-title')){let box=el.closest('.cbi-title').nextElementSibling;box.hidden=!box.hidden;el.textContent=box.hidden?'Show':'Hide'}
 a=ev.target.closest('a[data-switch]')
 if(a){ev.preventDefault();const box=a.closest('.cbi-section');box.querySelectorAll('.pane').forEach((v,i)=>v.hidden=i!==+a.dataset.switch);box.querySelectorAll('li').forEach((v,i)=>v.className=i===+a.dataset.switch?'cbi-tab':'cbi-tab-disabled')}
})
document.addEventListener('keydown',ev=>{if(ev.target.matches('.cbi-title [data-indicator]')&&ev.key==='Enter')ev.target.click()})
render()
</script>'''
# Local sample of the LuCI menu API. Only the theme script below ships in the APK.
html+='<script>const demoTitles='+json.dumps({r:allroutes[r]['title'] for r in routes})+''';
const tree={children:{}}
for(const [path,title] of Object.entries(demoTitles)){
 let node=tree
 for(const name of path.split('/'))node=node.children[name]??={name,children:{}}
 node.title=title
}
window.L={url:(...parts)=>'#/'+parts.join('/'),require:async()=>({menu:{load:async()=>tree,getChildren:n=>Object.values(n.children)}})}
</script><script>'''+versioned(Path('preview/sample.js'))+'''</script><script>'''+script+'''</script><script>
function openPersonalization(){
 const target=location.hash
 if(target==='#search'||target==='#updates'){
   history.replaceState(null,'','#/admin/status/overview?selah=home')
   document.querySelector(target==='#search'?'.sl-find':'.sl-center')?.click()
   return
 }
 if(!['#tour','#personalize-login','#personalize-layout','#personalize'].includes(target))return
 const btn=document.querySelector('.sp-direct')
 if(!btn)return
 history.replaceState(null,'','#/admin/status/overview?selah=home')
 if(target==='#tour'){
   document.querySelector('.sl-tools .sl-ib')?.click()
   document.querySelector('.st-launch')?.click()
   return
 }
 btn.click()
 if(target==='#personalize-login')document.querySelector('.sp-tabs [data-page="Login"]')?.click()
 if(target==='#personalize-layout')document.querySelector('.sp-tabs [data-page="Layout"]')?.click()
}
window.addEventListener('hashchange',openPersonalization)
openPersonalization()
</script></body></html>'''
write(out/'Selah.html',html+'\n<!-- OpenWrt LuCI Bootstrap CSS, Apache-2.0 · see NOTICE.txt -->')
