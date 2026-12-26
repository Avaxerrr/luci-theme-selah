## Find settings from anywhere in LuCI

Selah v1.2 adds ranked, typo-tolerant search. Open **Search settings** or press **Ctrl+K** and try “change Wi-Fi password”, “static IP for device” or “block a device”.

- Jump to a matching page, tab or field. Selah highlights the result and guides you to the editor when a network or interface needs to be chosen.
- Search uses your authorized LuCI menu, the current page and a built-in English list of common tasks. It sends no queries to a server. Search can find installed apps by menu name. Open an app to search fields outside the built-in list.
- Results are grouped by settings, pages, devices and system actions. Suggestions adapt to the page and frequently used tasks in this tab. The search box stays in place as the list changes.
- Find a device by name, IP or MAC on the dashboard and its device, map and traffic views. Device search uses existing status records without extra polling.

### Firmware alerts and navigation

- Open **Updates** in the footer or search for **Update center** to review OpenWrt and Selah separately. Installations remain manual.
- Review pending changes using LuCI’s own confirmation dialog. Common errors include troubleshooting tips alongside the original message.
- Expand technical field explanations, clear device filters in one tap and use larger navigation targets on mobile. Loading placeholders and short transitions respect reduced motion.
- **Review firmware update** opens Attended Sysupgrade. Clicking the title or version opens the same page. Opening it never starts a flash.
- **Release notes**, **View details** and **Dismiss** have separate controls. The buttons wrap on narrow screens and the details toggle works with the keyboard.
- **Home** now has a house icon and uses your accent color. Parent links are underlined, the current page is bold and redundant Overview labels are gone.

### Updating the theme

For OpenWrt 25.12 with LuCI Bootstrap. Refresh the package lists under **System → Software** and upgrade `luci-theme-selah` to `1.2-r1`, or use the signed ZIP with the [one-time installer](https://github.com/Avaxerrr/luci-theme-selah#installation). Refresh LuCI after installation. This release leaves your saved design intact.

Firmware upgrades are separate. Before upgrading OpenWrt, switch to Bootstrap and keep a copy of the Selah ZIP in case the new image omits third-party packages.

[Update guide](https://github.com/Avaxerrr/luci-theme-selah#updates) · [Recovery](https://github.com/Avaxerrr/luci-theme-selah#recovery-and-removal) · [Previous release](https://github.com/Avaxerrr/luci-theme-selah/releases/tag/v1.1)
