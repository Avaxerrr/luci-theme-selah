#!/bin/sh
# Run locally from the extracted release ZIP or a verified checkout.
set -eu
cd "$(dirname "$0")"
case "${1:-}" in
  --once|--feed) mode=$1 ;;
  *) echo "Usage: sh install.sh --once | --feed" >&2; exit 2 ;;
esac
grep -q "^DISTRIB_RELEASE='25\.12\." /etc/openwrt_release || { echo 'Requires OpenWrt 25.12'; exit 1; }
test -f /usr/share/ucode/luci/template/themes/bootstrap/header.ut
test -f /usr/share/ucode/luci/template/themes/bootstrap/sysauth.ut
test -f /www/luci-static/bootstrap/cascade.css
test -z "$(uci changes luci)" || { echo 'Save or revert pending LuCI settings first.'; exit 1; }
test "$(df -k /overlay | awk 'END{print $4}')" -ge 1024 || { echo 'Keep at least 1 MiB free on the overlay.'; exit 1; }
site=https://avaxerrr.github.io/luci-theme-selah
expected=0c8c759ca7b9b1360da85c89159991ac5d8d4eaab70158c60ad46bb820a6bbec
key=/etc/apk/keys/selah.pub.pem
feed=/etc/apk/repositories.d/selah.list
temp=$(mktemp -d /tmp/selah.XXXXXX)
trap 'rm -rf "$temp"' EXIT
mkdir "$temp/keys"
if test -f selah.pub.pem; then
  cp selah.pub.pem "$temp/keys/"
elif test -f keys/selah.pub.pem; then
  cp keys/selah.pub.pem "$temp/keys/"
else
  wget -O "$temp/keys/selah.pub.pem" "$site/selah.pub.pem"
fi
echo "$expected  $temp/keys/selah.pub.pem" | sha256sum -c -
if test "$mode" = --feed; then
  echo 'The public key will be trusted system-wide by APK. Verify the fingerprint first.'
  test ! -e "$key" || echo "$expected  $key" | sha256sum -c -
  test ! -e "$feed" || test "$(cat "$feed")" = "$site/apk/packages.adb"
fi
set -- ./luci-theme-selah-*.apk
test "$#" = 1 && test -f "$1" || { echo 'Place one Selah release APK beside this installer.'; exit 1; }
apk --keys-dir "$temp/keys" verify "$1"
apk --keys-dir "$temp/keys" --repositories-file /dev/null --no-network add --simulate "$1"
printf 'Proceed with %s installation? Type yes to continue. ' "$mode"
read -r answer
test "$answer" = yes || exit 1
apk --keys-dir "$temp/keys" --repositories-file /dev/null --no-network add "$1"
if test "$mode" = --feed; then
  # A local APK records an exact checksum in world. Keep the verified build,
  # but track its name for future upgrades through the signed feed.
  apk --keys-dir "$temp/keys" --repositories-file /dev/null --no-network add luci-theme-selah
  grep -qx 'luci-theme-selah' /etc/apk/world || { echo 'Could not enable theme updates.' >&2; exit 1; }
  cp "$temp/keys/selah.pub.pem" "$key"
  printf '%s\n' "$site/apk/packages.adb" > "$feed"
  if ! apk --repositories-file "$feed" --force-refresh update; then
    echo 'Installed. Refresh the package lists in Software when the feed is reachable.' >&2
  fi
fi
echo 'Installed. Select Selah under System → System → Language and Style. Keep Bootstrap installed.'
