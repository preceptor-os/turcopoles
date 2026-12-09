// Talks to Turcopoles on this computer: starts the helper the installed app ships and speaks MCP to it over stdio,
// one JSON-RPC message a line. Nothing goes over the network.
import { spawn } from "node:child_process";
import { findHelper } from "./find.ts";

export class TurcopolesError extends Error {}

export const problems = {
  missing:
    "Turcopoles isn't installed on this computer, or hasn't been opened yet. Install it from github.com/preceptor-os/turcopoles, open it once, then try again.",
  closed: "Turcopoles isn't open. Open Turcopoles, then try again.",
  access:
    "Turcopoles isn't sharing your meetings with other apps yet. In Turcopoles, open Settings › Connections, turn on “Let AI apps read your meetings”, then try again.",
  slow: "Turcopoles didn't answer in time. Make sure it's open, then try again.",
  broken: "Turcopoles didn't answer. Make sure it's open and up to date, then try again.",
};

/** Only tools that read: this plugin never changes anything in Turcopoles. */
type Read = "list_meetings" | "get_meeting" | "export_meeting";
export type Turcopoles = { call(name: Read, args?: Record<string, unknown>): Promise<string>; close(): void };

/** The installed Turcopoles, ready to answer. */
export function openTurcopoles(): Promise<Turcopoles> {
  const helper = findHelper();
  if (!helper) return Promise.reject(new TurcopolesError(problems.missing));
  return connect(helper);
}

export async function connect(command: string, args: string[] = [], env: NodeJS.ProcessEnv = process.env): Promise<Turcopoles> {
  // never start Turcopoles by itself: the person opens it
  const child = spawn(command, args, { env: { ...env, TURCOPOLES_MCP_NO_LAUNCH: "1" }, windowsHide: true });
  const waiting = new Map<number, { resolve: (r: any) => void; reject: (e: Error) => void }>();
  let next = 1;
  let stderr = "";
  let ended: TurcopolesError | undefined;
  const end = (error: TurcopolesError) => {
    ended ??= error;
    for (const w of waiting.values()) w.reject(ended);
    waiting.clear();
  };
  child.on("error", (e: NodeJS.ErrnoException) =>
    end(new TurcopolesError(e.code === "ENOENT" || e.code === "EACCES" ? problems.missing : problems.broken)),
  );
  child.on("close", () => end(new TurcopolesError(/isn't running|is closed/i.test(stderr) ? problems.closed : problems.broken)));
  child.stdin.on("error", () => undefined);
  child.stderr.setEncoding("utf8").on("data", (d: string) => (stderr = (stderr + d).slice(-4096)));
  let buffer = "";
  child.stdout.setEncoding("utf8").on("data", (d: string) => {
    buffer += d;
    let i;
    while ((i = buffer.indexOf("\n")) >= 0) {
      const line = buffer.slice(0, i).trim();
      buffer = buffer.slice(i + 1);
      if (!line) continue;
      let message;
      try {
        message = JSON.parse(line);
      } catch {
        continue;
      }
      const w = waiting.get(message.id);
      if (!w) continue;
      waiting.delete(message.id);
      if (message.error) w.reject(new TurcopolesError(problems.broken));
      else w.resolve(message.result);
    }
  });

  const ask = (method: string, params: object, ms: number) =>
    new Promise<any>((resolve, reject) => {
      if (ended) return reject(ended);
      const id = next++;
      const timer = setTimeout(() => {
        waiting.delete(id);
        reject(new TurcopolesError(problems.slow));
      }, ms);
      const done = <T>(f: (v: T) => void) => (v: T) => (clearTimeout(timer), f(v));
      waiting.set(id, { resolve: done(resolve), reject: done(reject) });
      child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n");
    });
  const close = () => {
    child.stdin.end();
    if (child.exitCode !== null || child.signalCode !== null) return;
    // the helper ends when its input does; this is for one that hangs. Obsidian's timers are the browser's: no unref.
    const timer = setTimeout(() => child.kill(), 2000);
    child.once("close", () => clearTimeout(timer));
  };

  try {
    await ask("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "turcopoles-obsidian", version: "0.1.0" } }, 10_000);
    child.stdin.write(JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) + "\n");
  } catch (e) {
    close();
    throw e;
  }
  return {
    close,
    async call(name, args = {}) {
      const result = await ask("tools/call", { name, arguments: args }, 30_000);
      const text = (result?.content ?? []).map((part: { text?: string }) => part.text ?? "").join("\n");
      if (!result?.isError) return text;
      if (/connecting AI apps turned off/i.test(text)) throw new TurcopolesError(problems.access);
      if (/isn't running|is closed/i.test(text)) throw new TurcopolesError(problems.closed);
      throw new TurcopolesError(`Turcopoles couldn't do that: ${text}`);
    },
  };
}
