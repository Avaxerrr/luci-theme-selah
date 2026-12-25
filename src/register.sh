#!/bin/sh
set -eu
[ -z "${IPKG_INSTROOT:-}" ] || exit 0
# Register a choice only. Never switch the active design at install time.
uci -q get luci.themes >/dev/null
if [ "$(uci -q get luci.themes.Selah || :)" != "/luci-static/selah" ]; then
    [ -z "$(uci changes luci)" ] || { echo 'Pending LuCI changes. Save or revert before registering Selah.' >&2; exit 1; }
    uci set luci.themes.Selah=/luci-static/selah
    uci commit luci
fi
