# Selah

A lightweight LuCI theme by [@Avaxerrr](https://github.com/Avaxerrr) for OpenWrt 25.12.

[Interactive demo](https://avaxerrr.github.io/luci-theme-selah/) · [Releases](https://github.com/Avaxerrr/luci-theme-selah/releases) · [Security](SECURITY.md)

![Selah dashboard with synthetic data](https://raw.githubusercontent.com/Avaxerrr/luci-theme-selah/main/assets/dashboard.png)

See the WAN connection, live throughput and wireless clients together. Choose Basic for everyday tasks or Advanced for the full menu your LuCI account can access. Press Ctrl+K to search. Device labels, favorites and appearance stay in the browser. The dashboard uses existing LuCI status data and adds no router daemon.

## Personalization

Select **Personalize** beside **Search settings** on wide screens, or search for **Customize** with Ctrl+K. You can also open the sun, moon or monitor icon and choose **Personalize Selah**. Preview your changes, then choose **Save changes** to keep them or **Cancel** to return. If you have unsaved edits, Selah asks before discarding them. For a five-step introduction, press Ctrl+K and search for **tour**.

- **Style** offers six presets that combine appearance, accent, spacing and login scenery. You can also adjust each setting individually and reduce motion. Selah adjusts accent text for readability on light and dark backgrounds.
- **Brand** changes the sidebar name, subtitle and logo. Choose waves, a plain background or your own image for the router card. Use a PNG, JPEG or WebP up to 3 MB. Position custom backgrounds with the horizontal and vertical sliders. The router hostname and project credits stay intact.
- **Login** previews the sign-in screen without logging out. Choose a split, centered or minimal layout. Auto uses Dawn in light mode and Midnight in dark mode. Other choices include Dusk, Fjord, Mesa, Grove, a solid color, a gradient or a local image. Check both the phone and desktop previews. Escape closes the enlarged preview and keeps your draft. The login logo, display name, accent and appearance follow the dashboard unless overridden. Anyone using the same browser profile and router address can see your welcome message and artwork before signing in.
- **Layout** sets the landing page and traffic graph window. Drag dashboard cards, move them with the arrows, or uncheck one to hide it. Keep at least one visible. The live graph collects samples while the page is open. Search for **widgets** to jump to three optional cards. WAN totals shows bytes and the traffic split since the counters last reset. Wi-Fi signal shows up to four of the weakest connections. DHCP leases shows up to four clients with leases, which can remain after a disconnect. All three reuse data from LuCI and start hidden.
- **Files** exports and imports a JSON copy of your design. Only active background images are included. Each appearance tab has its own reset. To restore everything, choose **Reset** and **Save changes**.

Preferences stay in this browser at this router address. Export a copy before clearing browser data or moving to another browser. For individual device labels and icons, open **Devices**, select a device and choose **Customize**. Those labels stay separate from the exported design.

## Installation

Test target: ASUS RT-AX52 on OpenWrt 25.12.6 with LuCI Bootstrap. The APK is architecture-independent. Compatibility on other devices needs testing. This package does not support older opkg releases or stock vendor firmware. Back up your configuration, keep Bootstrap installed and verify SSH access before switching themes.

1. Download the ZIP from [Releases](https://github.com/Avaxerrr/luci-theme-selah/releases). Extract it on your PC. Open `Selah.html` to preview with fictional data. Never flash the APK as firmware.
2. Confirm the signing public key SHA-256 through a trusted channel. Review `install.sh` before running it as root. Copy only the script, the APK and `selah.pub.pem` to a new temporary directory on the router over SSH.
3. From that directory, select **one** method. The script checks compatibility, disk space and the signature, then simulates the install and asks for approval.
   - `sh install.sh --once` uses a temporary key for this installation.
   - `sh install.sh --feed` also installs a system-wide trusted key and a repository for future updates. Trust is not restricted to Selah.
4. In LuCI go to **System → System → Language and Style**, choose **Selah** as the design and save. Refresh the page.

Public key file SHA-256

```text
0c8c759ca7b9b1360da85c89159991ac5d8d4eaab70158c60ad46bb820a6bbec
```

## Updates

**Moving from v1 to v1.1** requires a manual check. The original v1 checker only detects whole-number releases and can report that you are current even when v1.1 is available. Once the signed v1.1 release is available, follow the method you used for v1.

- **Feed** — Open **System → Software**, update the package lists and review the upgrade from `1-r10` to `1.1-r1` for `luci-theme-selah` only.
- **Temporary trust** — Download the signed release and repeat the [installation steps](#installation) with `sh install.sh --once`.

Refresh LuCI and confirm the version in **About**. From v1.1 onward, open **About → Check for updates** or optionally enable daily checks in that browser. The check sends a request to GitHub Pages on page load when due. It does not install software. See [Security](SECURITY.md) for details.

Firmware upgrades are separate. Switch to Bootstrap before a firmware upgrade and check compatibility before reinstalling.

## Recovery and removal

If the UI does not load, connect over SSH. Check `uci changes luci` first and resolve pending edits. Restore the stock theme and refresh LuCI.

```sh
uci set luci.main.mediaurlbase='/luci-static/bootstrap'
uci commit luci
```

To uninstall after switching, run `apk del luci-theme-selah`. If you used the Selah feed, also remove its two files `/etc/apk/repositories.d/selah.list` and `/etc/apk/keys/selah.pub.pem` to revoke trust. To roll back, remove the newer theme after switching to Bootstrap, verify the previous signed release and use its standalone installer. For [v1](https://github.com/Avaxerrr/luci-theme-selah/releases/tag/v1), use the corrected standalone script linked in its release notes.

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

Local output is unsigned. The tests use disposable keys and simulated data. The protected GitHub Actions release job produces signed downloads. Set `VERSION` without the v prefix for each public release, update the changelog and dispatch **Selah** on main with publishing enabled. Review the candidate before approving the release environment. Use minor releases for compatible features (v1.1), patch releases for fixes (v1.1.1) and major releases for breaking changes (v2). The initial v1 package was 1-r10. Later versions start at revision 1, such as 1.1-r1.

## Credits

Selah is licensed under [Apache-2.0](LICENSE). See [NOTICE.txt](NOTICE.txt) for OpenWrt LuCI, Bootstrap, Lucide, Feather and Manrope credits and license terms. This community project is independent of OpenWrt and ASUS.
