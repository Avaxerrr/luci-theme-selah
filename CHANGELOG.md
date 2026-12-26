## A shorter path to Selah updates

Selah v1.2.1 fixes a feed installation issue that could leave the theme on the same version even when APK reported success.

- **Review Selah update** opens Software with `luci-theme-selah` already selected. LuCI still shows the package details and asks for confirmation.
- If the software lists are stale, **Update lists…** is available from the review panel. Dismiss the result to see the refreshed package.
- Search for **update Selah** to open the Update center.
- New feed installations track the package by name while retaining APK signature verification. One-time installations keep their existing behavior.

### Installing this patch

On OpenWrt 25.12, refresh **System → Software** and upgrade only `luci-theme-selah` to `1.2.1-r1`. Reload LuCI and verify the version in **About**.

If an older feed install skips the upgrade, run the [signed ZIP installer](https://github.com/Avaxerrr/luci-theme-selah#installation) with `--feed` to repair it. For a one-time installation, use `--once`. Your saved design stays in place. No firmware flash is needed.

[Update guide](https://github.com/Avaxerrr/luci-theme-selah#updates) · [Previous release](https://github.com/Avaxerrr/luci-theme-selah/releases/tag/v1.2)
