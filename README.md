# Selah

[![Latest release](https://img.shields.io/github/v/release/Avaxerrr/luci-theme-selah?label=release&color=087f71)](https://github.com/Avaxerrr/luci-theme-selah/releases/latest)
[![Build and tests](https://github.com/Avaxerrr/luci-theme-selah/actions/workflows/selah.yml/badge.svg?branch=main)](https://github.com/Avaxerrr/luci-theme-selah/actions/workflows/selah.yml)
[![OpenWrt 25.12](https://img.shields.io/badge/OpenWrt-25.12-1675a5)](#compatibility)
[![Apache 2.0](https://img.shields.io/badge/license-Apache_2.0-536477)](LICENSE)

A lightweight theme for OpenWrt LuCI by [@Avaxerrr](https://github.com/Avaxerrr). Check WAN traffic, find connected devices and open router settings from one dashboard. Use **Basic** for everyday tasks or **Advanced** for the full menu available to your account.

**[Try the demo](https://avaxerrr.github.io/luci-theme-selah/) · [Download a release](https://github.com/Avaxerrr/luci-theme-selah/releases/latest)**

[Install](#installation) · [Upgrade](#updates) · [Search](#find-a-setting) · [Personalize](#personalization) · [FAQ](#faq) · [Recover](#recovery-and-removal) · [Security](SECURITY.md)

![Selah in dark mode showing WAN traffic, Wi-Fi networks and devices](https://raw.githubusercontent.com/Avaxerrr/luci-theme-selah/main/assets/dashboard.png)

### A closer look at Selah

| Style presets | Login screen | Mobile dashboard |
| :---: | :---: | :---: |
| ![The six style presets and live preview](https://raw.githubusercontent.com/Avaxerrr/luci-theme-selah/main/assets/Personalize.png) | ![Split login with the Dawn illustration](https://raw.githubusercontent.com/Avaxerrr/luci-theme-selah/main/assets/Login.png) | <img src="https://raw.githubusercontent.com/Avaxerrr/luci-theme-selah/main/assets/Mobile.png" width="106" alt="Overview on a phone"> |

The screenshots use fictional data. The demo follows the latest published release, so features shown here can appear on the main branch first.

## Compatibility

| Environment | What to expect |
| --- | --- |
| OpenWrt 25.12 with APK and LuCI Bootstrap | The theme is architecture-independent. Available controls depend on the device, installed apps and account permissions. |
| Older opkg releases or stock vendor firmware | Unsupported. |

## Installation

Back up your configuration, keep **Bootstrap** installed and confirm SSH access. The installer requires at least 1 MiB free on the overlay. Save or revert pending LuCI changes first.

1. Download the **Selah release ZIP** from [Releases](https://github.com/Avaxerrr/luci-theme-selah/releases). Skip the automatically generated source archives. Extract the ZIP on your computer. Open `Selah.html` to preview offline. Never flash the APK as firmware.
2. Verify the public key fingerprint through a trusted channel. Review `install.sh` before running it as root. For the original v1 ZIP, use the [corrected installer linked in the v1 notes](https://github.com/Avaxerrr/luci-theme-selah/releases/tag/v1).
3. Copy `install.sh`, `selah.pub.pem` and exactly one Selah APK into a new temporary directory on the router over SSH. From that directory, run **one** of the commands below. Review the simulation before typing `yes`.
4. Open **System → System → Language and Style**, select **Selah** and save. Refresh LuCI.

| Choose | Command | How updates work |
| --- | --- | --- |
| **One-time install** (recommended for most users) | `sh install.sh --once` | The installer uses a temporary key. Repeat with a new signed ZIP when you want to upgrade. |
| **Package feed** | `sh install.sh --feed` | Review upgrades in LuCI Software. The key stays trusted system-wide and can authenticate other packages too. |

<details>
<summary>Public key fingerprint and verification</summary>

Compute the SHA-256 of `selah.pub.pem` with `sha256sum selah.pub.pem` or `Get-FileHash .\selah.pub.pem -Algorithm SHA256` in PowerShell. Compare the result with the value below and an independently trusted copy.

```text
0c8c759ca7b9b1360da85c89159991ac5d8d4eaab70158c60ad46bb820a6bbec
```

The installer checks compatibility, available space, the key fingerprint and the APK signature before simulating installation. See [Security](SECURITY.md) for the trust model.

</details>

## Updates

Select **Updates** in the footer or search for **Update center**. The OpenWrt section opens Attended Sysupgrade when your account has access. The Selah section checks for theme releases. You can also use **About → Check for updates**. Enable **Check daily in this browser** to have Selah check GitHub Pages when you open LuCI, at most once a day. You decide when to install an update.

- **Package feed** — Select **Review Selah update**. LuCI opens Software with the theme selected. If prompted, choose **Update lists…**, then **Dismiss**. Select **Upgrade…**, review the version and confirm. Leave file overwriting off.
- **One-time install** — Download the latest signed release ZIP and repeat the [installation steps](#installation) with `sh install.sh --once`.

Reload LuCI and confirm the installed version in **About**. An APK summary that says only `OK` does not confirm that the version changed.

<details>
<summary>Repair an older feed installation that skips upgrades</summary>

Earlier feed installers could lock the theme to the exact APK initially installed. If you chose the feed and Software still shows the same upgrade, download the latest signed ZIP and run `sh install.sh --feed` again using the [installation steps](#installation). Starting with v1.2.1, this installs the verified package and enables normal upgrades by name. One-time installations can continue using `--once`.

</details>

## Find a setting

Press **Ctrl+K** or tap **Search settings**. Try **change Wi-Fi password**, **change DNS**, **block a device**, **static IP for device** or **update firmware**. Use the arrow keys and Enter to open a result. Escape closes search.

Selah ranks authorized pages, tabs, common tasks and fields on the current page. It handles common spelling mistakes and opens the relevant form tab when available. If a network or interface needs to be chosen, use the highlighted **Edit** control. You still choose the target and review any changes.

Suggestions include shortcuts for the current page and frequently used tasks. The clock icon marks frequent tasks. The tab remembers up to 32 selected guide IDs during the session. It does not save search text.

On the dashboard, Devices, Network map and Traffic, search by hostname, custom label, IP or MAC address to open a device card. Results use the Wi-Fi and DHCP records already available on Overview. A lease alone does not confirm a live connection. From other pages, open **Devices** first.

Search runs in your browser. It uses a built-in English index and the menu LuCI provides for your account. Installed apps with menu entries appear automatically. To find an unindexed field in an add-on, open its page and search again. Hardware, permissions and current settings can affect which fields appear.

## Personalization

Select **Personalize** beside **Search settings** on wide screens, or open the appearance menu and choose **Personalize Selah**. Press **Ctrl+K** and search for **tour** for a five-step introduction. Try changes in the preview, then select **Save changes** to keep them.

| Tab | What you can change |
| --- | --- |
| **Style** | Start with Original, Alpine, Sunset, Evergreen, Starlight or Harbor. Adjust the accent, appearance, spacing and motion. Accent text adapts for contrast. |
| **Brand** | Change the sidebar name, subtitle, logo and router card background. The router hostname and project credits stay intact. |
| **Login** | Compare split, centered and minimal layouts on desktop and phone. Pick one of six landscapes, a solid color, a gradient or an image. Auto follows light mode with Dawn and dark mode with Midnight. |
| **Layout** | Pick the landing page and graph window. Drag cards or use the arrows to reorder them. Keep at least one visible. |
| **Files** | Export a JSON design and import it in another browser. Review the file before sharing. It contains your chosen text, logos and active backgrounds. |

Search for **widgets** to find three optional cards. **WAN totals** shows the traffic split since the counters last reset. **Wi-Fi signal** lists up to four of the weakest connections. **DHCP leases** lists up to four clients with leases. A lease can outlast a connection.

<details>
<summary>Custom images, privacy and resets</summary>

Use PNG, JPEG or WebP images up to 3 MB. Position backgrounds with the horizontal and vertical sliders. Changing the visible area leaves the rest of the image in the export. Anyone using the same browser profile at that router address can see your login artwork and welcome text before signing in.

Press Escape to close an enlarged preview and keep your draft. Reset one section in its tab, or use **Reset** and **Save changes** to restore all personalization defaults. To edit individual device labels, choose **Devices → select a device → Customize**. Labels and favorites stay separate from exported designs.

</details>

## FAQ

**Will everyone see my design?** Preferences stay in this browser profile at this router address. Export your design before clearing site data, changing addresses or moving to another browser.

**Does Selah add load to the router?** The dashboard reuses LuCI status data. The optional cards add no polling or background service. The browser draws the charts and collects traffic samples while the page is open.

**Will it survive a firmware upgrade?** Save the signed ZIP and a design export, back up the router and switch to Bootstrap first. Official images may omit third-party packages. If Attended Sysupgrade lists `luci-theme-selah` but cannot build it, remove it from the requested image in advanced mode. Keep Bootstrap in the image. After upgrading, confirm compatibility and reinstall Selah if needed. Check the feed and key if you used the feed.

**Can I go back to the stock theme?** Yes. Select Bootstrap under **Language and Style**, save and refresh. You can leave Selah installed or remove it using the steps below.

## Firmware upgrades

Open **Updates → Prepare for upgrade**. Save the matching release ZIP and export your design. Download a separate OpenWrt configuration backup, confirm you can connect over SSH and switch to Bootstrap under **System → System → Language and Style**.

If the image builder reports a missing `luci-theme-selah`, turn on **Advanced mode** in Attended Sysupgrade and remove only that package from the image request. Keep `luci-theme-bootstrap`. For compatible upgrades, keep your settings. The restored settings can list Selah in the theme menu even when the APK is missing.

### Restore from your computer

1. After reboot, confirm OpenWrt 25.12 and Bootstrap work. Get the matching **Selah release ZIP** from [Releases](https://github.com/Avaxerrr/luci-theme-selah/releases) and extract it. Verify its source, compare the public key fingerprint with a trusted copy and review both scripts before use.
2. Use Python 3.10+ and OpenSSH. Confirm the router's SSH host key through a trusted channel and connect once with SSH. The utility stops on an unknown or changed host key. It never saves a password.
3. Open a terminal in the extracted folder. Replace `ROUTER` with the router's IPv4 address or hostname. Pick **one** command. On Windows you can use `py` in place of `python3`.

| Goal | Command |
|---|---|
| Compare installed files with this release, read-only | `python3 recover.py ROUTER --check` |
| Restore Selah and select it, using temporary signing trust | `python3 recover.py ROUTER --once --activate` |
| Restore Selah, select it and trust the feed key system-wide | `python3 recover.py ROUTER --feed --activate` |

Omit `--activate` to keep your current theme. Use `--port NUMBER` for a custom SSH port. Restoration opens two SSH connections. Review the package simulation and type `yes` only if the changes are expected. The tool checks the installed files before selecting Selah. Reload LuCI, then import your exported design under **Personalize → Files** if needed.

**Check installation** in the Update center reads local status on demand. An unavailable value can mean your LuCI account lacks access. A one-time install can have no feed or key. Use the matching ZIP's `--check` for the full theme file comparison. A matching feed address alone does not prove connectivity.

**If the same version is damaged**, APK may skip reinstalling it. Keep a trusted ZIP ready, select Bootstrap, save and confirm the login page works. Remove only `luci-theme-selah` through Software, then run the appropriate restore command above. Stop if removal would affect other packages. The recovery utility never removes packages or flashes firmware.

## Recovery and removal

<details>
<summary>Restore Bootstrap over SSH if LuCI will not load</summary>

Run `uci changes luci` first and resolve pending edits. Then run the following commands and refresh LuCI.

```sh
uci set luci.main.mediaurlbase='/luci-static/bootstrap'
uci commit luci
```

</details>

<details>
<summary>Uninstall Selah, remove feed trust or roll back</summary>

After switching to Bootstrap, run `apk del luci-theme-selah`. If you used the feed, remove `/etc/apk/repositories.d/selah.list` and `/etc/apk/keys/selah.pub.pem` to revoke trust.

To roll back, verify the previous signed release and use its standalone installer. For [v1](https://github.com/Avaxerrr/luci-theme-selah/releases/tag/v1), use the corrected script linked in its release notes.

</details>

## Development

<details>
<summary>Build and test locally</summary>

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

Local output is unsigned. The tests use disposable keys and simulated data. The protected GitHub Actions release job produces signed downloads.

</details>

## Credits

Selah is licensed under [Apache-2.0](LICENSE). See [NOTICE.txt](NOTICE.txt) for OpenWrt LuCI, Bootstrap, Lucide, Feather and Manrope credits and license terms. This community project is independent of OpenWrt and ASUS.
