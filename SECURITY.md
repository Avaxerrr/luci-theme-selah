# Security

Please use [private vulnerability reporting](https://github.com/Avaxerrr/luci-theme-selah/security/advisories/new) for suspected security issues. Include the OpenWrt and Selah versions and a minimal reproduction using synthetic data. Remove passwords, tokens, hostnames, addresses, logs and configuration backups.

## Scope

Selah targets LuCI Bootstrap on OpenWrt 25.12. The theme runs in the administration page with that page's privileges. Use trusted HTTPS for administration. The HTTP indicator reports the protocol and cannot validate the identity of your router. A local attacker able to modify the page could also modify this warning.

The package registers a theme using UCI and serves local assets. It adds no privileged daemon or RPC endpoint. The dashboard reads LuCI status and network data. Opening About can request system board information. Browser preferences and custom device labels are stored in local storage. No credentials belong there.

The personalization editor resizes and re-encodes local PNG, JPEG and WebP images in your browser. It accepts no remote image links or SVG uploads. Login artwork and text are visible before sign-in in the same browser profile. Avoid sensitive details. The theme leaves the native LuCI login form and its event handlers intact. A preferences export includes your chosen text, logo and active background images in plain form. Positioning an image leaves the parts outside the visible area in the file. Inactive backgrounds can remain in browser storage until removed or reset. Review the export before sharing. It excludes device labels, favorites, network configuration and consent to update checks. Imports are validated against the theme settings and take effect locally when saved.

## Updates and trust

The browser checks a fixed public JSON URL manually or, with consent, when a page loads after the daily interval. GitHub Pages receives ordinary request metadata including the public IP. Selah omits cookies and the referring URL and sends no configuration, device identifiers or telemetry. Release metadata is advisory. It cannot select an installation URL or execute downloaded code.

Package and index signatures are verified with APK. A key in the system keyring can authenticate other software too. Prefer temporary verification if you do not want continuing trust. Confirm the key fingerprint through a trusted channel before installation. Never disable signature checking for a downloaded release. A valid signature proves origin under that key and cannot guarantee safe code or freshness.

## Installation checks and recovery

The on-demand browser check queries LuCI's package list and reads only the Selah feed and public key through the existing file API when permitted. It compares the loaded CSS revision to the interface version. These local indicators cannot authenticate a compromised router.

Use the recovery utility from a trusted release ZIP. Inspect the scripts before use. The APK and index are signed. The ZIP, scripts and file manifest are not individually signed. Hash checks detect mismatches with the selected kit. Verify the SSH host key separately and keep the release ZIP on a trusted computer. The tool transfers files to a temporary directory over SSH, checks APK signatures and requests confirmation before installation. An interrupted connection can leave public release files in the router's temporary storage until reboot. Feed installation grants lasting system-wide trust. One-time installation does not revoke any prior trust.

## Release integrity

Official releases include a signed APK and a signed package index. The signing key is isolated from ordinary builds and pull requests. Releases require automated checks and approval. Local builds are unsigned.

If you suspect a key compromise, stop using the feed, remove its key, switch to Bootstrap and inspect the router. Report the issue privately. Verify any replacement fingerprint through an independent trusted channel. No independent security audit is claimed.
