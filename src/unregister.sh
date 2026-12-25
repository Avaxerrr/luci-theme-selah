#!/bin/sh
set -eu
[ -z "${IPKG_INSTROOT:-}" ] || exit 0
[ -z "$(uci changes luci)" ] || { echo 'Save or revert pending LuCI changes first.' >&2; exit 1; }
if [ "$(uci -q get luci.main.mediaurlbase || :)" = /luci-static/selah ]; then
    uci set luci.main.mediaurlbase=/luci-static/bootstrap
fi
if [ "$(uci -q get luci.themes.Selah || :)" = /luci-static/selah ]; then
    uci delete luci.themes.Selah
fi
uci commit luci
