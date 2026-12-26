// Disposable key only. The actual release key never enters this test.
import {generateKeyPairSync} from 'node:crypto'
import {createKernel} from 'unkernel'
import fs from 'node:fs'
const vm=await createKernel({})
const {privateKey,publicKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'})
async function run(command,input){
  const r=await vm.exec('sh',['-ec',command],{input})
  if(r.exitCode)throw Error(r.stderr+r.stdout)
  return r.stdout
}
try{
  const apk=fs.readdirSync('dist').find(f=>f.endsWith('.apk'))
  if(!/^luci-theme-selah-\d+(?:\.\d+){0,2}-r\d+\.apk$/.test(apk))throw Error('Bad apk name')
  await run('mkdir -p /tmp/keys; cat >/tmp/apk; chmod 755 /tmp/apk',fs.readFileSync('tools/sbin/apk.static'))
  await run('cat >/tmp/test.pem',privateKey.export({format:'pem',type:'pkcs8'}))
  await run('cat >/tmp/keys/test.pub.pem',publicKey.export({format:'pem',type:'spki'}))
  await run('cat >/tmp/'+apk,fs.readFileSync('dist/'+apk))
  console.log(await run(`
    cd /tmp
    if ./apk --keys-dir /tmp/keys verify *.apk; then exit 1; fi
    ./apk adbsign --allow-untrusted --sign-key test.pem *.apk
    ./apk mkndx --keys-dir /tmp/keys --sign-key test.pem -o packages.adb *.apk
    ./apk --keys-dir /tmp/keys verify *.apk packages.adb
    mkdir empty
    if ./apk --keys-dir /tmp/empty verify *.apk; then exit 1; fi
    echo 'Signed index and package verified. Missing trust rejected.'
  `))
}finally{await vm.stop()}
