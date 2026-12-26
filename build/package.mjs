import { createKernel } from 'unkernel'
import fs from 'node:fs'
const vm=await createKernel({})
try {
 async function run(script,input,encoding='utf8'){
   let result=await vm.exec('sh',['-ec',script],{input,encoding})
   if(result.exitCode!==0)throw Error(result.stdout+' '+result.stderr+' exit '+result.exitCode)
   return result.stdout
 }
 for(const [file,path] of [['tools/sbin/apk.static','apk'],['tools/files.tar','files.tar'],['src/register.sh','register'],['src/unregister.sh','unregister']]){
   let bytes=fs.readFileSync(file)
   if(file.endsWith('.sh'))bytes=Buffer.from(bytes.toString().replaceAll('\r',''))
   await run('cat > /tmp/'+path,bytes)
 }
 const release=fs.readFileSync('VERSION','utf8').trim()
 if(!/^[1-9][0-9]{0,5}(?:\.(?:0|[1-9][0-9]{0,5})){0,2}$/.test(release))throw Error("Invalid release")
 const version=release+(release==='1'?'-r10':'-r1')
 const name='luci-theme-selah-'+version+'.apk'
 console.log(await run(`
 cd /tmp
 chmod 755 apk register unregister
 if [ "${release}" != 1 ]; then test "$(./apk version -t 1-r10 '${version}')" = '<'; fi
 mkdir root
 tar xf files.tar -C root
 ./apk mkpkg -F root -I name:luci-theme-selah -I version:${version} -I arch:noarch -I "description:Selah theme and navigation for LuCI" -I "depends:luci-theme-bootstrap" -I "license:Apache-2.0 AND OFL-1.1 AND ISC AND MIT" --script post-install:register --script post-upgrade:register --script pre-deinstall:unregister -o ${name}
 ./apk --allow-untrusted adbdump ${name} | head -21
 ./apk --allow-untrusted verify ${name}
 mkdir -p fixture/www/luci-static/bootstrap fixture/usr/share/ucode/luci/template/themes/bootstrap
 touch fixture/www/luci-static/bootstrap/cascade.css fixture/www/luci-static/bootstrap/logo_48.png fixture/usr/share/ucode/luci/template/themes/bootstrap/header.ut fixture/usr/share/ucode/luci/template/themes/bootstrap/sysauth.ut
 ./apk mkpkg -F fixture -I name:luci-theme-bootstrap -I version:1-r1 -I arch:noarch -I description:fixture -o luci-theme-bootstrap-1-r1.apk
 mkdir -p test/bin test/sbin test/etc
 cp /bin/busybox test/bin/
 ln -s busybox test/bin/sh
 cat >test/sbin/uci <<'UCI'
#!/bin/sh
[ "$1" != "-q" ] || shift
case "$1" in
 changes) exit 0;;
 get) [ "$2" = luci.themes ] && exit 0; [ -f /etc/$2 ] || exit 1; read v </etc/$2; echo "$v";;
 set) echo "\${2#*=}" >"/etc/\${2%%=*}";;
 delete) /bin/busybox rm /etc/$2;;
 commit) exit 0;;
 *) exit 1;;
esac
UCI
 chmod 755 test/sbin/uci
 echo /luci-static/bootstrap >test/etc/luci.main.mediaurlbase
 ./apk --root /tmp/test --initdb --force-non-repository --no-network --allow-untrusted add ./luci-theme-bootstrap-1-r1.apk ./${name}
 test -f test/usr/share/ucode/luci/template/themes/selah/header.ut
 test -f test/www/luci-static/selah/logo_48.png
 test -f test/www/luci-static/selah/skin.css
 test -f test/usr/share/ucode/luci/template/themes/selah/sysauth.ut
 grep -q 'selah.js' test/usr/share/ucode/luci/template/themes/selah/footer.ut
 test -s test/www/luci-static/selah/selah.js
 grep -x /luci-static/selah test/etc/luci.themes.Selah
 grep -x /luci-static/bootstrap test/etc/luci.main.mediaurlbase
 echo /luci-static/selah >test/etc/luci.main.mediaurlbase
 ./apk --root /tmp/test --no-network del luci-theme-selah
 test ! -e test/etc/luci.themes.Selah
 test ! -f test/www/luci-static/selah/skin.css
 test -f test/usr/share/ucode/luci/template/themes/bootstrap/header.ut
 test ! -f test/usr/share/ucode/luci/template/themes/selah/footer.ut
 grep -x /luci-static/bootstrap test/etc/luci.main.mediaurlbase
 echo 'Install, registration and removal passed with test fixtures'
 `))
 fs.writeFileSync('dist/'+name,await run('cat /tmp/'+name,undefined,'buffer'))
} finally {await vm.stop()}
