# turcopoles-mcp

One command that starts the MCP server of [Turcopoles](https://turcopoles.so), the free meeting notes app that runs on your own computer. With it, an AI app such as Claude, Cursor or Hermes can search and read your meetings, notes and transcripts.

```json
{
  "mcpServers": {
    "turcopoles": {
      "command": "npx",
      "args": ["-y", "turcopoles-mcp"]
    }
  }
}
```

## What you need

- Turcopoles installed and opened once, on Mac, Windows or Linux. [Download it here](https://turcopoles.so).
- In Turcopoles, **Settings → AI apps → Let AI apps read your meetings** turned on. It is off until you turn it on. Changing meetings is a second switch, also off.
- Node.js 18 or newer.

## What it does

The MCP server is inside Turcopoles. The app ships a small helper, `turcopoles-mcp`, that passes messages between an AI app and Turcopoles, and opens Turcopoles in the background when it's closed. This package finds that helper and starts it, with input and output handed straight through. It is the same as pasting the helper's path from Turcopoles's Settings into your AI app, without the path.

It looks here:

| Computer | Place |
| --- | --- |
| Mac | `/Applications/Turcopoles.app`, then `~/Applications/Turcopoles.app` |
| Windows | where Turcopoles was installed (it notes this in `%APPDATA%\Turcopoles`), then `%LOCALAPPDATA%\Programs\Turcopoles` |
| Linux | `~/.config/Turcopoles/bin/turcopoles-mcp`, a copy the AppImage leaves there when it opens |

Set `TURCOPOLES_MCP_HELPER` to the helper's full path to use another copy.

## Links to meetings

Every meeting the tools return has a `link`, `turcopoles://meeting/<id>`. Opening it brings Turcopoles forward on that meeting (or on the meeting list if the meeting is gone), so an AI app can hand you a clickable way back to what it read. A link only opens a meeting; it can't change anything.

## Without Turcopoles

The server still starts and lists Turcopoles's tools, so an AI app or a directory can see what it offers. Every tool call answers that Turcopoles needs to be installed, with the download link. Install Turcopoles, then restart your AI app.

## Privacy

This package makes no network calls, sends no telemetry and writes nothing to disk. Your meetings stay in Turcopoles. An AI app you connect may send what it reads to its own online model.

## Development

```sh
npm test         # no dependencies to install
npm run tools    # writes tools.json again from the app's tool definitions (needs the repo's pnpm install)
```

`tools.json` is the tool list given when Turcopoles isn't installed. A test in the app (`app/test/mcpLauncherTools.test.ts`) fails when it no longer matches the app.

MIT license.
