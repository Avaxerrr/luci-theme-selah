# Selah

A lightweight LuCI theme by [@Avaxerrr](https://github.com/Avaxerrr) for OpenWrt 25.12.

[Interactive demo](https://avaxerrr.github.io/luci-theme-selah/) · [Releases](https://github.com/Avaxerrr/luci-theme-selah/releases) · [Security](SECURITY.md)

![Selah dashboard with synthetic data](https://raw.githubusercontent.com/Avaxerrr/luci-theme-selah/main/assets/dashboard.png)

See the WAN connection, live throughput and wireless clients together. Choose Basic for everyday tasks or Advanced for the full menu your LuCI account can access. Press Ctrl+K to search. Device labels, favorites and appearance stay in the browser. The dashboard uses existing LuCI status data and adds no router daemon.

## Personalization

Use **Appearance** to choose Light, Dark or System. In **Devices**, select a device and choose **Customize** to change its label and icon for this browser. The sidebar shows the router hostname under Selah.

Changing the logo, brand name or palette requires a custom build. Start with `assets/logo.svg`, the sidebar in `src/selah.js`, the footer and About dialog in `src/native.js`, and the light and dark color variables in `src/skin.css`. Some dashboard graphics use their own colors. Check both appearances in the preview before installing. Keep custom builds separate from the official feed so a stock update won't overwrite them.

## Installation

Test target: ASUS RT-AX52 on OpenWrt 25.12.6 with LuCI Bootstrap. The APK is architecture-independent. Compatibility on other devices needs testing. This package does not support older opkg releases or stock vendor firmware. Back up your configuration, keep Bootstrap installed and verify SSH access before switching themes.

1. Download the ZIP from [Releases](https://github.com/Avaxerrr/luci-theme-selah/releases). Extract it on your PC. Open `Selah.html` to preview with fictional data. Never flash the APK as firmware.
2. For v1, use the [standalone installer](https://github.com/Avaxerrr/luci-theme-selah/releases/download/v1/install.sh) in place of the copy inside the ZIP. It isolates the APK check from unrelated cached feeds. Its SHA-256 is `5d7d71b9b17edb40b5b32c63485e5cc8b3b5d25597e902ebcafbf8b5c3bbea93`. Confirm the signing public key SHA-256 through a trusted channel. Review `install.sh` before running it as root. Copy only the script, the APK and `selah.pub.pem` to a new temporary directory on the router over SSH.
3. From that directory, select **one** method. The script checks compatibility, disk space and the signature, then simulates the install and asks for approval.
   - `sh install.sh --once` uses a temporary key for this installation.
   - `sh install.sh --feed` also installs a system-wide trusted key and a repository for future updates. Trust is not restricted to Selah.
4. In LuCI go to **System → System → Language and Style**, choose **Selah** as the design and save. Refresh the page.

Public key file SHA-256

```text
0c8c759ca7b9b1360da85c89159991ac5d8d4eaab70158c60ad46bb820a6bbec
```

## Updates

Open **About → Check for updates** or optionally enable daily checks in that browser. The check sends a request to GitHub Pages on page load when due. It does not install software. See [Security](SECURITY.md) for details.

With the feed enabled, open **System → Software**, update the package lists and review the upgrade for `luci-theme-selah` only. With temporary trust, repeat the standalone installation from the new release. Firmware upgrades are separate. Switch to Bootstrap before a firmware upgrade and check compatibility before reinstalling.

## Recovery and removal

If the UI does not load, connect over SSH. Check `uci changes luci` first and resolve pending edits. Restore the stock theme and refresh LuCI.

```sh
uci set luci.main.mediaurlbase='/luci-static/bootstrap'
uci commit luci
```

To uninstall after switching, run `apk del luci-theme-selah`. If you used the Selah feed, also remove its two files `/etc/apk/repositories.d/selah.list` and `/etc/apk/keys/selah.pub.pem` to revoke trust. To roll back, remove the newer theme after switching to Bootstrap, verify the previous signed release and use its standalone installer. No previous public release exists for v1.

## Development

The router theme lives in `src/` with graphics in `assets/`. The build scripts in `build/` use the LuCI menu samples in `tests/fixtures/` to map menu icons. The other fixtures support the browser tests and offline demo. The sample network and preview generator in `preview/` stay out of the APK.

Use Python 3.12+, Node.js 24.20+ with npm and Google Chrome. Run each command from the repository root. Python and Node fetch locked build dependencies. The preview needs no network access.

```sh
npm ci --ignore-scripts
python build/prepare.py
python build/build.py
npm run package
npm run test:signatures
npm test
python build/release.py
```

Local output is unsigned. The tests use disposable keys and simulated data. The protected GitHub Actions release job produces signed downloads. Bump `VERSION` by one for each public release, update the changelog and dispatch **Selah** on main with publishing enabled. Review the candidate before approving the release environment. Public releases use v1, v2, v3 and so on. APK uses 1-r10 to supersede development builds, then 2-r1, 3-r1 and so on.

## Credits

Selah is licensed under [Apache-2.0](LICENSE). See [NOTICE.txt](NOTICE.txt) for OpenWrt LuCI, Bootstrap, Lucide, Feather and Manrope credits and license terms. This community project is independent of OpenWrt and ASUS.
