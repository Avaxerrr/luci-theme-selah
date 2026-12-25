"""Pin the Alpine package builder used in the isolated ARM64 test environment."""
from pathlib import Path
import tarfile, urllib.request, hashlib
archive=Path("tools/checked.apk")
archive.parent.mkdir(exist_ok=True)
if not archive.is_file():
    url="https://dl-cdn.alpinelinux.org/alpine/v3.24/main/aarch64/apk-tools-static-3.0.15-r0.apk"
    urllib.request.urlretrieve(url,archive)
if hashlib.sha256(archive.read_bytes()).hexdigest()!="e9fa4d53b611dc2d985a5a30beea4c7917eddcc2f415d34ad11e08580fadaa87":
    raise SystemExit("Unexpected Alpine package hash")
target=Path("tools/sbin/apk.static")
target.parent.mkdir(exist_ok=True)
with tarfile.open(archive,ignore_zeros=True) as package:
    target.write_bytes(package.extractfile("sbin/apk.static").read())
