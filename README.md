# Smart Rosary WebMCP

This repository supplies 14 browser tools for the [Dashboard](https://drlechk.github.io/smartrosary-dashboard/) and the **Smart Rosary** skill for AI assistants.

[Download the skill ZIP](https://github.com/drlechk/smartrosary-mcp/releases/latest/download/smartrosary-webmcp.zip) · [Read the instructions](skills/smartrosary-webmcp/SKILL.md) · [Setup and examples](https://drlechk.github.io/smartrosary-howto/howto/dashboard-en.html#webmcp-skill)

## Install

Upload the single-skill ZIP where supported. For folder imports such as Gemini Apps, extract it and select the inner `smartrosary-webmcp` directory containing `SKILL.md`. For local discovery copy this directory into your client's skills folder. Keep `agents/` and `assets/` alongside `SKILL.md`. The PNG and SVG use the Dashboard mark. Clients choose whether to display custom icons.

Connect the Rosary in the Dashboard and grant WebMCP access for that session. The skill alone provides no access to the browser. Do not enter the Dashboard URL as a remote MCP endpoint. Start with a read-only battery query. Private reads and each action require confirmation in the Dashboard. See the [tool guide](skills/smartrosary-webmcp/SKILL.md) for dashboard workflows, remote control and limits.

For example, to find an intention image, open the matching picker in `intentions`, inspect `dialog`, then use `smartrosary_dashboard_action` on the search field with a name or filename. Get fresh refs. Stop before choosing unless asked to save. A tile with `effect=save_image` writes immediately. Check the status in the section summary for device confirmation. A dispatched action alone does not confirm storage. Use `repeat_image` only on a separate explicit request. Never retry an uncertain write. Local search also works through the paired bridge.

## Smart Rosary Desktop

In Smart Rosary Desktop, use Smart Rosary → MCP & Skill to export the bundled local bridge and skill. Extract the ZIP and use its setup instructions. On Linux run `node install.cjs` inside the extracted Smart Rosary folder with Node.js 22+ and Codex CLI. Keep the Desktop Dashboard open and use its WebMCP switch and pairing field. The local bridge works without Chrome. The app does not set up a client or authorize device access automatically.

## Optional local bridge for Codex

[Download the complete desktop ZIP](https://github.com/drlechk/smartrosary-mcp/releases/latest/download/smartrosary-codex.zip) and extract the entire folder. Open **Start.html**. With Node.js 22+ and Codex CLI available, double-click **Install macOS.command** or **Install Windows.cmd** and press Enter to confirm. A terminal window opens automatically. No commands or package downloads are needed. The launchers are unsigned and system policies may block execution. Check the source and published checksums before running. The individual skill ZIP is included for clients that support skill import.

The bridge runs on the same computer as the Dashboard. It exposes only pairing and the registered Smart Rosary tools. It has no Chrome debugging permissions. Use Node.js 22+ and a trusted checkout. From this repository on macOS or Linux run

```sh
npm ci --ignore-scripts --prefix bridge
npm test --prefix bridge
codex mcp add smartrosary -- "$(command -v node)" "$PWD/bridge/server.mjs"
```

Open a new Codex session. In Chrome, connect the Rosary on the [official Dashboard](https://drlechk.github.io/smartrosary-dashboard/) and allow WebMCP. Ask Codex to run `smartrosary_pair`. Under Settings → WebMCP → Local MCP bridge, enter the single-use code and connect. If Chrome asks for local network access, allow it only on the trusted Dashboard. Ask for the battery level. Requests use the native WebMCP tools of this tab. The Dashboard still asks for confirmation before writing.

The code is valid for two minutes and at most five incorrect attempts. Pair only with a code you requested locally. Each Codex server process accepts one tab on a random loopback port. To stop, disconnect the bridge, turn off WebMCP, close the tab or end the client session. A disconnected, cancelled or timed-out write may have reached the device. Read back before doing anything else. Never automatically repeat it. Remove the configuration with `codex mcp remove smartrosary`.

## Maintain

Edit `webmcp.js` and `skills/smartrosary-webmcp/` here. Use Node.js 22+ and Python 3.9+. Run `npm run build` to refresh the single-skill archive and `npm test` to verify its contents and the browser helpers. Commit the ZIP with the sources. The Dashboard build pins the browser module. The installer, landing page and How-to link to the latest stable release assets. Run the Rosary Lab offline browser and SD checks before release.

See the [SmartRosary license](LICENSE).

## Skill releases

Pushes to main and pull requests stage the verified single-skill ZIP. For a stable release, set the version in the root `package.json`, build and commit the skill and push a matching `vMAJOR.MINOR.PATCH` tag on that commit. After the tests, GitHub Actions publishes the ZIP and its SHA-256 checksum. The [installer](https://drlechk.github.io/smartrosary-web-installer/) uses the [latest stable ZIP](https://github.com/drlechk/smartrosary-mcp/releases/latest/download/smartrosary-webmcp.zip). The same release contains the desktop ZIP with the bundled bridge. Build it locally with `npm run bundle --prefix bridge` and check it with `npm run test:bundle --prefix bridge` after installing the bridge dependencies.
