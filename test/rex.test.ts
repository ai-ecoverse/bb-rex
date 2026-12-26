import assert from "node:assert/strict";
import { test } from "node:test";
import { labelOf, linkTo, openSession, type Run } from "../lib/rex.ts";

const OLD = "session:01a2605c-5ce5-711d-9aee-000000000001";
const NEW = "session:01a2605c-5ce5-711d-9aee-000000000002";
const missing = () => Object.assign(new Error("spawn rex ENOENT"), { code: "ENOENT" });

function rex(sessions: string[], heard: string[][] = []): Run {
  return async (file, args) => {
    heard.push([file, ...args]);
    if (file === "gone") throw missing();
    return JSON.stringify(
      args[0] === "ls"
        ? { sessions: sessions.map((session_id) => ({ session_id, label: "one" })) }
        : { session_id: NEW },
    );
  };
}

const asked = { folder: "/demo/shop", label: "Fix the checkout", sessionId: OLD };

test("opens the thread's session again while it's there", async () => {
  assert.deepEqual(await openSession(asked, rex([OLD]), ["rex"]), { sessionId: OLD, isNew: false });
});

test("opens a new one in the folder once that is closed, with the Rex that's installed", async () => {
  const heard: string[][] = [];
  assert.deepEqual(await openSession(asked, rex([], heard), ["gone", "rex"]), { sessionId: NEW, isNew: true });
  assert.deepEqual(heard.at(-1), ["rex", "new", "Fix the checkout", "--cwd", "/demo/shop", "--json"]);
});

test("says so where there's no Rex, or when it fails", async () => {
  await assert.rejects(openSession(asked, rex([]), ["gone"]), /isn’t installed/);
  const failing: Run = async () => {
    throw new Error("no server");
  };
  await assert.rejects(openSession(asked, failing, ["rex", "other"]), /no server/);
});

test("names a session so that it isn't read as an option", () => {
  assert.equal(labelOf("--help  me\nplease"), "help me please");
  assert.equal(labelOf(" - "), "bb");
  assert.equal(labelOf("x".repeat(80)).length, 48);
  assert.equal(linkTo(OLD), `rex://session/${OLD}`);
});
