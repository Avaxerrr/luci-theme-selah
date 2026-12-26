## Prepare for a firmware upgrade and restore Selah

Selah v1.3 helps you prepare for an OpenWrt upgrade and recover if the new image leaves the theme out.

- **Updates → Prepare for upgrade** brings together the matching recovery ZIP, design export, backup and Bootstrap settings. The firmware pages show a reminder before you build or flash an image.
- **Check installation** compares the installed package, loaded styles, Bootstrap, feed and public key where your account allows it. When LuCI reports a new installed version after an update, Selah tells you which version to expect on reload.
- **Recover from your computer** with `recover.py` in the release ZIP. Check the theme files over SSH, reinstall a missing theme and optionally restore the signed feed. You review the installation before anything is installed.

### Get v1.3

On OpenWrt 25.12, refresh **System → Software** and upgrade only `luci-theme-selah` to `1.3-r1`. Reload LuCI. If Selah is missing, download **Selah-v1.3.zip** below and follow the [recovery steps](https://github.com/Avaxerrr/luci-theme-selah#firmware-upgrades).

Selah keeps firmware installation under OpenWrt’s control. A firmware upgrade can still omit third-party packages. Save the recovery ZIP before switching to Bootstrap.

[Installation guide](https://github.com/Avaxerrr/luci-theme-selah#installation) · [Security and verification](https://github.com/Avaxerrr/luci-theme-selah/blob/main/SECURITY.md)
