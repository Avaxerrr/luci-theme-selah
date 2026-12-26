"""Run from an extracted Selah release ZIP with Python 3 and OpenSSH."""
import argparse
import hashlib
import io
from pathlib import Path
import re
import secrets
import subprocess
import tarfile

BASE = Path(__file__).resolve().parent
APK = "__SELAH_APK__"
KEY = "0c8c759ca7b9b1360da85c89159991ac5d8d4eaab70158c60ad46bb820a6bbec"
FILES = {"install.sh": "__INSTALL_HASH__", "selah-files.sha256": "__MANIFEST_HASH__",
         "selah.pub.pem": KEY}
FEED = "https://avaxerrr.github.io/luci-theme-selah/apk/packages.adb"


def checked(name):
    data = (BASE / name).read_bytes()
    if name in FILES and hashlib.sha256(data).hexdigest() != FILES[name]:
        raise ValueError(f"Unexpected {name}. Extract a fresh, trusted release ZIP.")
    return data


def bundle():
    stream = io.BytesIO()
    with tarfile.open(fileobj=stream, mode="w") as archive:
        for name in [*FILES, APK, "packages.adb"]:
            data = checked(name)
            entry = tarfile.TarInfo(name)
            entry.size = len(data)
            entry.mode = 0o600
            archive.addfile(entry, io.BytesIO(data))
    return stream.getvalue()


def destination(host):
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9.-]{0,252}", host):
        raise ValueError("Use an IPv4 address or DNS hostname without a username or port.")
    return "root@" + host


def connect(args, script, data=None):
    # OpenSSH owns authentication. Never accept a password as a command argument.
    subprocess.run(["ssh", "-T" if data is not None else "-t", "-p", str(args.port),
                    "-o", "StrictHostKeyChecking=yes", "-o", "ForwardAgent=no",
                    "-o", "ClearAllForwardings=yes", "-o", "ConnectTimeout=10",
                    destination(args.host), script], input=data, check=True)


def verify(manifest):
    return f"""
apk --no-network list --installed luci-theme-selah | grep -F '{APK[:-4]} ' ||
    {{ echo 'Matching Selah package not installed.' >&2; exit 1; }}
sha256sum -cs {manifest} || {{ echo 'Theme file check failed. Switch to Bootstrap and follow the repair guide in README.md.' >&2; exit 1; }}
for item in header.ut sysauth.ut; do
  file="/usr/share/ucode/luci/template/themes/selah/$item"
  test -s "$file" && test "$(readlink "$file")" = "../bootstrap/$item" ||
    {{ echo 'Check Bootstrap templates.' >&2; exit 1; }}
done
logo=/www/luci-static/selah/logo_48.png
test "$(readlink "$logo")" = ../bootstrap/logo_48.png
test -s "$logo"
test -s /www/luci-static/bootstrap/cascade.css
test "$(uci -q get luci.themes.Selah)" = /luci-static/selah
echo 'Selah package, files and Bootstrap links checked.'
"""


def status():
    return f"""
printf 'Active theme  '
uci -q get luci.main.mediaurlbase || echo unknown
if test -f /etc/apk/keys/selah.pub.pem; then
  echo '{KEY}  /etc/apk/keys/selah.pub.pem' | sha256sum -c -
else echo 'No persistent Selah key.'; fi
if test -f /etc/apk/repositories.d/selah.list; then
  test "$(cat /etc/apk/repositories.d/selah.list)" = '{FEED}' ||
    {{ echo 'Unexpected feed.' >&2; exit 1; }}
  echo 'Selah feed configured.'
else echo 'No Selah feed configured.'; fi
"""


def recover(args):
    if not re.fullmatch(r"luci-theme-selah-\d+(\.\d+){0,2}-r\d+\.apk", APK):
        raise ValueError("Use recover.py from the extracted release ZIP.")
    preflight = """set -eu
grep -E "^DISTRIB_RELEASE='25[.]12[.]" /etc/openwrt_release ||
    { echo 'Requires OpenWrt 25.12.' >&2; exit 1; }
"""
    if args.check:
        connect(args, preflight + status() + verify("-"), checked("selah-files.sha256"))
        return
    version = APK[len('luci-theme-selah-'):-4]
    mode = "--feed" if args.feed else "--once"
    print("Check the public key fingerprint against an independent trusted copy.", KEY, flush=True)
    if args.feed:
        print("The feed adds system-wide signing trust. Upgrades remain manual.", flush=True)
    if args.activate:
        print("Selah will become the active theme after file verification.", flush=True)
    folder = "/tmp/selah-" + secrets.token_hex(12)
    stage = preflight + f"""
test -z "$(uci changes luci)" || {{ echo 'Pending LuCI settings.' >&2; exit 1; }}
umask 077
mkdir {folder}
cd {folder}
trap 'rm -rf {folder}' EXIT
tar -xf -
mkdir keys
cp selah.pub.pem keys/
echo '{KEY}  selah.pub.pem' | sha256sum -c -
apk --keys-dir "$PWD/keys" --no-network verify ./{APK} packages.adb
old=$(apk --no-network list --installed luci-theme-selah | cut -d' ' -f1)
if test -n "$old"; then
  cmp=$(apk version -t "${{old#luci-theme-selah-}}" '{version}')
  test "$cmp" != '>' || {{ echo 'Refusing to downgrade Selah.' >&2; exit 1; }}
fi
trap - EXIT
"""
    activate = """
test -z "$(uci changes luci)"
uci set luci.main.mediaurlbase=/luci-static/selah
uci commit luci
test "$(uci get luci.main.mediaurlbase)" = /luci-static/selah
""" if args.activate else ""
    install = preflight + f"""
cd {folder}
trap 'rm -rf {folder}' EXIT
sh install.sh {mode}
""" + verify("selah-files.sha256") + activate + status()
    connect(args, stage, bundle())
    connect(args, install)
    print("Done. Refresh LuCI." if args.activate else "Done. Select Selah in Language and Style.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("host", help="Router IPv4 address or hostname with a verified SSH host key")
    parser.add_argument("--port", type=int, default=22)
    modes = parser.add_mutually_exclusive_group(required=True)
    modes.add_argument("--check", action="store_true", help="Read-only file and configuration checks")
    modes.add_argument("--once", action="store_true", help="Use temporary signing trust")
    modes.add_argument("--feed", action="store_true", help="Restore feed and system-wide signing trust")
    parser.add_argument("--activate", action="store_true", help="Select Selah after successful verification")
    args = parser.parse_args()
    if not 1 <= args.port <= 65535 or (args.check and args.activate):
        parser.error("Check port and mode. Activation requires --once or --feed.")
    try:
        recover(args)
    except (OSError, ValueError) as error:
        parser.exit(1, str(error) + "\n")
    except subprocess.CalledProcessError:
        parser.exit(1, "SSH or a router check failed. Review the output before retrying.\n")


if __name__ == "__main__":
    main()
