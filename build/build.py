from pathlib import Path
import hashlib, shutil, json, re, tarfile, io, base64
from collections import OrderedDict
fixtures=Path('tests/fixtures')
version=Path('VERSION').read_text().strip()
assert re.fullmatch(r'[1-9][0-9]{0,5}(?:\.(?:0|[1-9][0-9]{0,5})){0,2}',version)
revision=version.replace('.', '-')
Path('tools').mkdir(exist_ok=True)
if Path('staging').exists(): shutil.rmtree('staging')
media=Path('staging/www/luci-static/selah')
media.mkdir(parents=True,exist_ok=True)
out=Path('dist')
out.mkdir(exist_ok=True)
assets=Path('.')
icons=assets/'node_modules/lucide-static'
font=assets/'node_modules/@fontsource-variable/manrope'
def write(p,s):p.write_bytes(s.encode('utf-8'))
for name in ['logo.svg','landscape.svg','dusk.svg','midnight.svg','fjord.svg','grove.svg','mesa.svg','router.svg']:shutil.copyfile(Path('assets')/name,media/name)
shutil.copyfile(font/'files/manrope-latin-wght-normal.woff2',media/'manrope.woff2')
shutil.copyfile('NOTICE.txt',media/'LICENSES.txt')
for doc in ['NOTICE.txt','LICENSE','README.md','SECURITY.md','install.sh']:shutil.copyfile(doc,out/doc)
# Menu files and feature predicates checked against the RT-AX52.
excluded={'admin/status/routesj':'ip-tiny and ip-full absent','admin/status/iptables':'nftables active','admin/system/mounts':'block utility absent','admin/network/switch':'swconfig absent, VLANs use Devices','admin/network/firewall/custom':'fw3 helpers absent'}
allroutes={}
for p in sorted((fixtures/'usr/share/luci/menu.d').glob('*.json')):
    for name,entry in json.loads(p.read_text(encoding='utf8')).items():
        if 'title' in entry:allroutes[name]=entry
order=lambda p:allroutes[p].get('order',999)
parents={}
for section in ('status','system','network'):
    for p in sorted(allroutes,key=order):
        if p.startswith('admin/'+section+'/') and p.count('/')==2 and p not in excluded:
            parents[p]=sorted([q for q in allroutes if q.startswith(p+'/') and q not in excluded],key=order) or [p]
routes=[x for leaves in parents.values() for x in leaves]
glyphs=dict(overview='layout-dashboard',routes='signpost',nftables='shield',logs='scroll-text',processes='cpu',channel_analysis='radio',realtime='chart-spline',system='settings',admin='key-round',startup='power',crontab='calendar-clock',leds='lightbulb',flash='archive-restore',reboot='rotate-ccw',attendedsysupgrade='cloud-download',network='network',wireless='wifi',dhcp='ethernet-port',dns='globe',diagnostics='activity',firewall='shield-check',logout='log-out')
glyphs['package-manager']='package'
skin=Path('src/skin.css').read_text(encoding='utf8')+'\n'+Path('src/navigation.css').read_text(encoding='utf8')
script=Path('src/selah.js').read_text(encoding='utf8')
skin+='\n'+Path('src/dashboard.css').read_text(encoding='utf8')
skin+='\n'+Path('src/polish.css').read_text(encoding='utf8')
skin+='\n'+Path('src/native.css').read_text(encoding='utf8')
skin+='\n'+Path('src/personal.css').read_text(encoding='utf8')
skin+='\n'+Path('src/login.css').read_text(encoding='utf8')
skin+='\n'+Path('src/extras.css').read_text(encoding='utf8')
skin+='\n'+Path('src/search.css').read_text(encoding='utf8')
skin+='\n'+Path('src/refine.css').read_text(encoding='utf8')
skin+='\n'+Path('src/recovery.css').read_text(encoding='utf8')
skin+='\n:root{--selah-revision:'+revision+'}'
script=script.replace('    // NATIVE LAYOUT',Path('src/native.js').read_text(encoding='utf8'))
script=script.replace('    // NAVIGATION HELPERS',Path('src/polish.js').read_text(encoding='utf8'))
script=script.replace('    // DASHBOARD',Path('src/dashboard.js').read_text(encoding='utf8'))
script=script.replace('    // UPDATES',Path('src/updates.js').read_text(encoding='utf8')).replace('__SELAH_VERSION__',version)
for part in ['preferences','login','personal','tour','search']:
    script=script.replace('// '+part.upper(),Path('src/'+part+'.js').read_text(encoding='utf8'))
script=script.replace('// RECOVERY',Path('src/recovery.js').read_text(encoding='utf8'))
script=script.replace('__SELAH_PUBLIC_KEY__',json.dumps(Path('keys/selah.pub.pem').read_text().strip()))
write(media/'selah.js',script)
tpl=Path('staging/usr/share/ucode/luci/template/themes/selah')
tpl.mkdir(parents=True,exist_ok=True)
footer=Path('src/footer.ut').read_text(encoding='utf8')
assert footer.count('</body>')==1
write(tpl/'footer.ut','{# Selah · Bootstrap footer with deferred navigation enhancement · Apache-2.0 #}\n'+footer.replace('</body>','<script defer src="{{ media }}/selah.js?r='+revision+'"></script>\n\t</body>'))
(media/'icons').mkdir(exist_ok=True)
for glyph in 'house palette shield-check grip-vertical download upload rotate-ccw check signal signal-zero signal-low signal-medium signal-high sliders-horizontal panel-left-close panel-left-open circle-question-mark monitor search moon sun star menu x monitor-smartphone workflow wifi wifi-off arrow-right arrow-down arrow-up cpu memory-stick hard-drive clock-3 globe smartphone laptop microchip activity network chart-spline arrow-left pause play chevron-right copy router list-tree circle-check history pencil printer tv tablet gamepad-2 camera triangle-alert circle-alert info'.split():
    shutil.copyfile(icons/'icons'/(glyph+'.svg'),media/'icons'/(glyph+'.svg'))
    skin+=f'\n.sl-icon.sl-{glyph}{{--glyph:url("icons/{glyph}.svg")}}'
for p in [*parents,'admin/logout']:
    glyph=glyphs[p.split('/')[-1]]
    svg=(icons/'icons'/(glyph+'.svg')).read_text(encoding='utf8')
    write(media/'icons'/(glyph+'.svg'),svg)
    skin+=f'\n#topmenu a[href$="/{p}"],.sl-link[data-sl-key="{p}"]{{--glyph:url("icons/{glyph}.svg")}}'
    skin+=f'\nbody:is([data-page="{p.replace("/","-")}"],[data-page^="{p.replace("/","-")}-"]) #topmenu a[href$="/{p}"]{{background:var(--wash);color:var(--green);font-weight:780}}'
skin+='\n.sl-icon.sl-log-out{--glyph:url("icons/log-out.svg")}'
write(media/'skin.css',skin+'\n')
for css in ['cascade','mobile']:
    write(media/(css+'.css'),'@import url("../bootstrap/'+css+'.css");\n@import url("skin.css?r='+revision+'");\n')
def versioned(file):
    return file.read_text(encoding='utf8').replace('\r','')
with tarfile.open('tools/files.tar','w') as tar:
    for f in sorted(Path('staging').rglob('*')):
        info=tar.gettarinfo(str(f),arcname=f.relative_to('staging').as_posix())
        info.uid=info.gid=info.mtime=0
        info.mode=0o755 if f.is_dir() else 0o644
        info.uname=info.gname='root'
        tar.addfile(info,None if f.is_dir() else io.BytesIO(f.read_bytes()))
    prefix='usr/share/ucode/luci/template/themes/selah'
    for folder,name,target in [(prefix,'header.ut','../bootstrap/header.ut'),(prefix,'sysauth.ut','../bootstrap/sysauth.ut'),('www/luci-static/selah','logo_48.png','../bootstrap/logo_48.png')]:
        info=tarfile.TarInfo(folder+'/'+name)
        info.type=tarfile.SYMTYPE;info.linkname=target;info.mode=0o777;tar.addfile(info)
# Hash the actual staged files, excluding the three links to Bootstrap checked separately.
checks=''.join(hashlib.sha256(p.read_bytes()).hexdigest()+'  /'+p.relative_to('staging').as_posix()+'\n'
               for p in sorted(Path('staging').rglob('*')) if p.is_file())
write(out/'selah-files.sha256',checks)
write(out/'recover.py',Path('recover.py').read_text(encoding='utf8')
      .replace('__SELAH_APK__',f'luci-theme-selah-{version}-r{1 if version!="1" else 10}.apk')
      .replace('__INSTALL_HASH__',hashlib.sha256((out/'install.sh').read_bytes()).hexdigest())
      .replace('__MANIFEST_HASH__',hashlib.sha256(checks.encode()).hexdigest()))
inventory=['# Selah · RT-AX52 menu inventory','','OpenWrt 25.12.6 · LuCI 26.288.56989~75a306d · Bootstrap','',f'{len(parents)} main entries and {len(routes)} page targets inferred from the installed menu files, enabled services and file checks. LuCI controls visibility for each signed-in account. Log out is an action, excluded from the page count.','','| Menu | Page | View |','|---|---|---|']
for parent,items in parents.items():
    for p in items:
        v=allroutes[p]['action']
        inventory.append('| '+allroutes[parent.split('/')[0]+'/'+parent.split('/')[1]]['title']+' / '+allroutes[parent]['title']+' | '+allroutes[p]['title']+' | '+v['path']+' |')
inventory+=['','## Conditional routes excluded from the samples','']+['- '+p+' — '+s for p,s in excluded.items()]
write(out/'Inventory.md','\n'.join(inventory))
print(len(parents),'main entries,',len(routes),'pages')
preview=Path('preview/preview.py')
exec(compile(versioned(preview),str(preview),'exec'))
