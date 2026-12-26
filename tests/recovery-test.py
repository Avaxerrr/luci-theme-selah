"""Exercise the packaged client with a simulated SSH boundary, never a real host."""
from argparse import Namespace
import importlib.util
import io
import json
from pathlib import Path
import shutil
import tarfile
import tempfile
from unittest.mock import patch

with tempfile.TemporaryDirectory() as dest:
    root = Path(dest)
    for name in ["recover.py", "install.sh", "selah-files.sha256"]:
        shutil.copyfile(Path("dist") / name, root / name)
    spec = importlib.util.spec_from_file_location("kit", root / "recover.py")
    kit = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(kit)
    shutil.copyfile("keys/selah.pub.pem", root / "selah.pub.pem")
    (root / "packages.adb").write_bytes(b"fixture")
    (root / kit.APK).write_bytes(b"fixture")
    args = Namespace(host="router.example", port=22, check=True, activate=False, feed=False)
    scripts = {}
    with patch.object(kit.subprocess, "run") as run, patch("builtins.print"):
        kit.recover(args)
        assert run.call_count == 1
        command = run.call_args.args[0]
        assert "StrictHostKeyChecking=yes" in command and "root@router.example" in command
        assert "uci set" not in command[-1] and "install.sh" not in command[-1]
        scripts["check"] = command[-1]
        args.check = False
        for mode in ("once", "feed"):
            run.reset_mock()
            args.feed = args.activate = mode == "feed"
            kit.recover(args)
            assert run.call_count == 2
            first, second = run.call_args_list
            with tarfile.open(fileobj=io.BytesIO(first.kwargs["input"])) as tar:
                assert set(tar.getnames()) == {*kit.FILES, kit.APK, "packages.adb"}
            script = second.args[0][-1]
            assert "sh install.sh --" + mode in script
            assert ("uci set" in script) == args.activate
            scripts[mode] = [first.args[0][-1], script]
        run.reset_mock()
        (root / "install.sh").write_bytes(b"changed")
        try:
            kit.recover(args)
            raise AssertionError("Modified installer accepted")
        except ValueError:
            assert not run.called
        for host in ["-p2222", "a;id", "host\n", "user@router", "a b"]:
            try:
                kit.destination(host)
                raise AssertionError("Unsafe host accepted")
            except ValueError:
                pass
    print(json.dumps(scripts))
