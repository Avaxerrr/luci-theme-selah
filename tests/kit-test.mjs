// Replay the utility's SSH commands inside the same disposable VM as the signature tests.
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import assert from 'node:assert/strict'

export async function testKit(run,apk){
  const python=process.platform==='win32'?'python':'python3'
  const scripts=JSON.parse(execFileSync(python,['tests/recovery-test.py'],{encoding:'utf8'}))
  const fingerprint=(await run('sha256sum /tmp/keys/test.pub.pem')).split(' ')[0]
  const original='0c8c759ca7b9b1360da85c89159991ac5d8d4eaab70158c60ad46bb820a6bbec'
  const fixture=s=>s.replaceAll(original,fingerprint)
  await run('cat >/tmp/install.sh',fixture(fs.readFileSync('dist/install.sh','utf8')))
  await run('cat >/tmp/selah-files.sha256',fs.readFileSync('dist/selah-files.sha256'))
  await run(`
    cd /tmp
    mkdir -p /etc/apk/keys /etc/apk/repositories.d /usr/share/ucode/luci/template/themes/bootstrap /www/luci-static/bootstrap /overlay /usr/bin
    echo "DISTRIB_RELEASE='25.12.7'" >/etc/openwrt_release
    cp keys/test.pub.pem selah.pub.pem
    tar cf kit.tar install.sh selah-files.sha256 selah.pub.pem ${apk} packages.adb
    ./apk --initdb --keys-dir /tmp/keys --no-network --force-non-repository add ./bootstrap.apk
    echo test >/www/luci-static/bootstrap/cascade.css
    echo test >/www/luci-static/bootstrap/logo_48.png
    echo test >/usr/share/ucode/luci/template/themes/bootstrap/header.ut
    echo test >/usr/share/ucode/luci/template/themes/bootstrap/sysauth.ut
    echo /luci-static/bootstrap >/etc/luci.main.mediaurlbase
    cat >/usr/bin/uci <<'SH'
#!/bin/sh
[ "$1" != "-q" ] || shift
case "$1" in
 changes|commit) exit 0;;
 get) [ "$2" = luci.themes ] && exit 0; cat "/etc/$2";;
 set) echo "\${2#*=}" >"/etc/\${2%%=*}";;
 *) exit 1;;
esac
SH
    cat >/usr/bin/apk <<'SH'
#!/bin/sh
case "$*" in *--force-refresh*) exit 0;; esac
# The VM runs entirely in RAM.
exec /tmp/apk --force-non-repository "$@"
SH
    cat >/usr/bin/df <<'SH'
#!/bin/sh
echo 'overlay 4096 1024 3072 25% /overlay'
SH
    chmod +x /usr/bin/uci /usr/bin/apk /usr/bin/df
  `)
  for(const mode of ['once','feed']){
    const [stage,install]=scripts[mode].map(fixture)
    await run('PATH=/usr/bin:$PATH; (\n'+stage+'\n) </tmp/kit.tar')
    const result=await run('PATH=/usr/bin:$PATH; echo yes | (\n'+install+'\n)')
    assert(result.includes('Selah package, files and Bootstrap links checked.'))
    assert(result.includes('/luci-static/'+(mode==='feed'?'selah':'bootstrap')))
    const report=await run('PATH=/usr/bin:$PATH; (\n'+fixture(scripts.check)+'\n) </tmp/selah-files.sha256')
    assert(report.includes(mode==='feed'?'Selah feed configured.':'No Selah feed configured.'))
  }
  await run('echo broken >/www/luci-static/selah/skin.css')
  await assert.rejects(run('PATH=/usr/bin:$PATH; (\n'+fixture(scripts.check)+'\n) </tmp/selah-files.sha256'),/file check failed/)
  console.log('Recovery ZIP, temporary and persistent trust, activation and damaged file detection passed.')
}
