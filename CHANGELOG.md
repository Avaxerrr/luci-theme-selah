## Selah v1

The first public release targets OpenWrt 25.12 with LuCI Bootstrap. It includes the live dashboard, searchable Basic and Advanced navigation, a device list, network map, traffic inspection, light and dark modes, and an offline demo.

- About shows the installed versions, credits and release links. An HTTP indicator warns when the admin page is unencrypted.
- Update checks are optional. Installation always requires an administrator.
- The package and feed index are signed. The internal package version is 1-r10 so an existing development build upgrades normally.

Read the [installation and recovery guide](https://github.com/Avaxerrr/luci-theme-selah#installation) first. Keep Bootstrap installed and confirm SSH access. This is a theme package, never a firmware image.

### Installer note

Use [install.sh](https://github.com/Avaxerrr/luci-theme-selah/releases/download/v1/install.sh) in place of the installer bundled in the original ZIP. The standalone script isolates the local transaction from cached OpenWrt indexes, avoiding unrelated signature warnings. The signed APK, feed index and original ZIP are unchanged. The SHA-256 digest of the standalone script is `5d7d71b9b17edb40b5b32c63485e5cc8b3b5d25597e902ebcafbf8b5c3bbea93`.
