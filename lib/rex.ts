import { homedir } from "node:os";
import { join } from "node:path";

const SESSION_ID = /^session:[0-9a-f-]{36}$/;
const LONGEST_LABEL = 48;

export type Run = (file: string, args: readonly string[]) => Promise<string>;

/** Where Rex may be. The one on the path can be left over from an older app. */
export function places(home: string = homedir()): string[] {
  return [
    "rex",
    join(
      home,
      "Library/Application Support/com.superlogical.rex/RexServer/Versions/Current/Rex Server.app/Contents/MacOS/rex",
    ),
    "/Applications/Rex.app/Contents/Helpers/Rex Server.rex/Contents/MacOS/rex",
  ];
}

export function linkTo(sessionId: string): string {
  return `rex://session/${sessionId}`;
}

/** A session's name comes first on the command line, where a dash would begin an option. */
export function labelOf(title: string): string {
  const label = title.replace(/\s+/g, " ").trim().replace(/^-+\s*/, "").slice(0, LONGEST_LABEL).trim();
  return label === "" ? "bb" : label;
}

function sessionIdOf(json: unknown): string | null {
  const id = (json as { session_id?: unknown } | null)?.session_id;
  return typeof id === "string" && SESSION_ID.test(id) ? id : null;
}

const isMissing = (error: unknown) => (error as NodeJS.ErrnoException | null)?.code === "ENOENT";

/** Opens the session again that a thread had, or a new one in its folder. */
export async function openSession(
  { folder, label, sessionId }: { folder: string; label: string; sessionId: string | null },
  run: Run,
  candidates: readonly string[] = places(),
): Promise<{ sessionId: string; isNew: boolean }> {
  for (const rex of candidates) {
    let listed: string;
    try {
      listed = await run(rex, ["ls", "--json"]);
    } catch (error) {
      if (isMissing(error)) continue;
      throw error;
    }
    const { sessions } = JSON.parse(listed) as { sessions?: unknown };
    if (!Array.isArray(sessions)) throw new Error("Rex answered in a way this plugin doesn’t know.");
    const isThere = sessions.some((one) => sessionIdOf(one) === sessionId);
    if (sessionId !== null && isThere) return { sessionId, isNew: false };
    const created = sessionIdOf(
      JSON.parse(await run(rex, ["new", labelOf(label), "--cwd", folder, "--json"])),
    );
    if (created === null) throw new Error("Rex didn’t say which session it opened.");
    return { sessionId: created, isNew: true };
  }
  throw new Error("Rex isn’t installed on this thread’s machine.");
}
