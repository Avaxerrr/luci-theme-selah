from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import hashlib,tarfile,re,xml.etree.ElementTree as ET
base=Path("staging/www/luci-static/selah")
for f in base.rglob("*.svg"):
 assert ET.parse(f).getroot().tag=="{http://www.w3.org/2000/svg}svg",f
for name in re.findall(r'url\("?([^\)"]+)',(base/'skin.css').read_text()):
 assert (base/name).is_file(),name
with tarfile.open('tools/files.tar') as t:
 assert [i.name for i in t if i.name.endswith('.js')]==['www/luci-static/selah/selah.js']
 assert not any('/bootstrap/' in i.name for i in t)
 assert t.getmember('usr/share/ucode/luci/template/themes/selah/header.ut').linkname=='../bootstrap/header.ut'
 script=t.extractfile('www/luci-static/selah/selah.js').read()
 assert script in Path('dist/Selah.html').read_bytes()
folder=Path('dist')
version=Path('VERSION').read_text().strip()
revision=10 if version=='1' else 1
assert list(folder.glob('*.apk'))==[folder/f'luci-theme-selah-{version}-r{revision}.apk']
files=sorted(p for p in folder.iterdir() if p.name!='SHA256SUMS.txt')
(folder/'SHA256SUMS.txt').write_text(''.join(hashlib.sha256(f.read_bytes()).hexdigest()+'  '+f.name+'\n' for f in files))
with ZipFile(f'Selah-v{version}.zip','w',compression=ZIP_DEFLATED) as z:
 for f in sorted(folder.iterdir()): z.write(f,f.name)
with ZipFile(f'Selah-v{version}.zip') as z:
 assert z.testzip() is None
 for f in files:assert z.read(f.name)==f.read_bytes()
print('Selah bundle checked:',Path(f'Selah-v{version}.zip').stat().st_size,'bytes')
