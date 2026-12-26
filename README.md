# Smart Rosary WebMCP

This repository supplies the five browser tools for the [Dashboard](https://drlechk.github.io/smartrosary-dashboard/) and the **Smart Rosary** skill for AI assistants.

[Download the skill ZIP](https://raw.githubusercontent.com/drlechk/smartrosary-mcp/main/skills/smartrosary-webmcp.zip) · [Read the instructions](skills/smartrosary-webmcp/SKILL.md) · [Setup and examples](https://drlechk.github.io/smartrosary-howto/howto/dashboard-en.html#webmcp-skill)

## Install

Upload the single-skill ZIP where supported. For folder imports such as Gemini Apps, extract it and select the inner `smartrosary-webmcp` directory containing `SKILL.md`. For local discovery copy this directory into your client's skills folder. Keep `agents/` and `assets/` alongside `SKILL.md`. The PNG and SVG use the Dashboard mark. Clients choose whether to display custom icons.

Connect the Rosary in the Dashboard and grant WebMCP access for that session. The skill alone provides no access to the browser. Do not enter the Dashboard URL as a remote MCP endpoint. Start with a read-only battery query. The two write tools require confirmation in the Dashboard.

## Optional local bridge for Codex

The bridge runs on the same computer as the Dashboard. It exposes only pairing and the five Smart Rosary tools. It has no Chrome debugging permissions. Use Node.js 22+ and a trusted checkout. From this repository on macOS or Linux run

```sh
npm ci --ignore-scripts --prefix bridge
npm test --prefix bridge
codex mcp add smartrosary -- "$(command -v node)" "$PWD/bridge/server.mjs"
```

Open a new Codex session. In Chrome, connect the Rosary on the [official Dashboard](https://drlechk.github.io/smartrosary-dashboard/) and allow WebMCP. Ask Codex to run `smartrosary_pair`. Under Settings → WebMCP → Local MCP bridge, enter the single-use code and connect. If Chrome asks for local network access, allow it only on the trusted Dashboard. Ask for the battery level. Requests use the native WebMCP tools of this tab. The Dashboard still asks for confirmation before writing.

The code is valid for two minutes and at most five incorrect attempts. Pair only with a code you requested locally. Each Codex server process accepts one tab on a random loopback port. To stop, disconnect the bridge, turn off WebMCP, close the tab or end the client session. A disconnected, cancelled or timed-out write may have reached the device. Read back before doing anything else. Never automatically repeat it. Remove the configuration with `codex mcp remove smartrosary`.

## Maintain

Edit `webmcp.js` and `skills/smartrosary-webmcp/` here. Use Node.js 22+ and Python 3.9+. Run `npm run build` to refresh the single-skill archive and `npm test` to verify its contents and the browser helpers. Commit the ZIP with the sources. The Dashboard and How-to builds consume the same repository revision. Refresh both consumers before publishing changes. Run the Rosary Lab offline browser and SD checks before release.

See the [SmartRosary license](LICENSE).
