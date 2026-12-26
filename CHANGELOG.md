## Make Selah your own

Selah v1.1 lets you change the dashboard and sign-in screen from **Personalize**. Start with a preset, preview it on desktop and phone, then save the design in your browser. The router’s hostname and LuCI sign-in process stay the same.

> [!IMPORTANT]
> **Upgrading from v1?** The v1 checker can miss this release. If you use the Selah feed, refresh **System → Software** and upgrade only `luci-theme-selah` from `1-r10` to `1.1-r1`. For a one-time installation, follow the [upgrade guide](https://github.com/Avaxerrr/luci-theme-selah#updates) with the signed release ZIP. No firmware flash is needed.

### New in v1.1

- **Six style presets** combine color, spacing and login artwork. Choose your own name, logo, accent and background, or customize the sign-in screen separately with three layouts and six landscapes.
- **Three optional dashboard cards** show WAN totals, the weakest Wi-Fi signals and DHCP leases. They start hidden and use existing LuCI data. Choose your landing page, reorder cards and set the traffic graph window.
- **A five-step tour** explains navigation, search and the dashboard. Press **Ctrl+K** and try `tour`, `widgets` or `login` to jump straight in.
- **Portable designs** let you export your preferences and import them in another browser. Review the JSON before sharing. It includes your text, logos and active backgrounds.

### Improvements

- Live updates has a dedicated pause and resume button. The sidebar keeps the scrollbar clear of menu items.
- Adjust image positioning, preview a phone layout and reset individual sections. Accent text adapts to the selected colors for readability.
- Starting with v1.1, the update checker recognizes minor and patch releases. Daily checks remain optional and installing an update still requires approval.

### Fixes

- Escape closes the enlarged login preview without losing edits. Closing the editor with unsaved changes prompts you first. Exports omit inactive backgrounds.
- Long firewall rules wrap on small screens. Time sync, SSH key entry and diagnostics controls have more space. The router illustration now has matching outer antennas.

### Installation and compatibility

For OpenWrt 25.12 with LuCI Bootstrap and APK. Keep Bootstrap installed and confirm SSH access before switching. The v1.1 checks used simulated LuCI data and package installation tests. Hardware validation for this version is pending.

[Installation guide](https://github.com/Avaxerrr/luci-theme-selah#installation) · [Recovery](https://github.com/Avaxerrr/luci-theme-selah#recovery-and-removal) · [Security](https://github.com/Avaxerrr/luci-theme-selah/blob/main/SECURITY.md) · [Previous release](https://github.com/Avaxerrr/luci-theme-selah/releases/tag/v1)
