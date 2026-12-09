import { accessSync, constants, readFileSync } from "node:fs";
import nodePath from "node:path";

// Where Turcopoles keeps its own files, the same places its helper looks.
export function profileFolder(platform, env, home) {
  const path = platform === "win32" ? nodePath.win32 : nodePath.posix;
  if (env.TURCOPOLES_USER_DATA) return env.TURCOPOLES_USER_DATA;
  if (platform === "darwin")
    return path.join(home, "Library", "Application Support", "Turcopoles");
  if (platform === "win32")
    return env.APPDATA ? path.join(env.APPDATA, "Turcopoles") : undefined;
  return path.join(env.XDG_CONFIG_HOME || path.join(home, ".config"), "Turcopoles");
}

// Every place the installed helper can be, most likely first.
export function helperPlaces(platform, env, home, read = readText) {
  const path = platform === "win32" ? nodePath.win32 : nodePath.posix;
  const profile = profileFolder(platform, env, home);
  if (platform === "darwin") {
    const inside = ["Turcopoles.app", "Contents", "Resources", "bin", "turcopoles-mcp"];
    return [
      path.join("/Applications", ...inside),
      path.join(home, "Applications", ...inside),
    ];
  }
  if (platform === "win32") {
    const inside = ["resources", "bin", "turcopoles-mcp.exe"];
    // Turcopoles writes where it was installed each time it opens, which covers a folder the person chose.
    const exe = profile && read(path.join(profile, "mcp-launch"))?.trim();
    return [
      exe && path.join(path.dirname(exe), ...inside),
      env.LOCALAPPDATA &&
        path.join(env.LOCALAPPDATA, "Programs", "Turcopoles", ...inside),
    ].filter(Boolean);
  }
  // Linux: the AppImage mounts somewhere new each time, so Turcopoles keeps a copy of the helper in its profile folder.
  return [path.join(profile, "bin", "turcopoles-mcp")];
}

// TURCOPOLES_MCP_HELPER, when set, is the only place looked at.
export function findHelper({
  platform = process.platform,
  env = process.env,
  home = env.HOME || env.USERPROFILE || "",
  runs = canRun,
  read = readText,
} = {}) {
  const places = env.TURCOPOLES_MCP_HELPER
    ? [env.TURCOPOLES_MCP_HELPER]
    : helperPlaces(platform, env, home, read);
  return places.find(runs);
}

function canRun(file) {
  try {
    accessSync(file, constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

function readText(file) {
  try {
    return readFileSync(file, "utf8");
  } catch {
    return undefined;
  }
}
