import { experimental_PluginRpcRefusal, type BbPluginApi } from "@get-bb/plugin-sdk";
import { hostContract, rpcContract } from "./lib/contract.ts";
import { linkTo } from "./lib/rex.ts";

const refuse = (message: string) => new experimental_PluginRpcRefusal({ code: "invalid", message });

export default function plugin(bb: BbPluginApi) {
  const host = bb.hosts.experimental_client({ contract: hostContract });
  /** Two taps at once are one session. */
  const going = new Map<string, Promise<{ link: string; isNew: boolean }>>();

  async function open(threadId: string) {
    const thread = await bb.sdk.threads.get({ threadId });
    if (thread.environmentId === null) throw refuse("This thread has no folder.");
    const { hostId, path } = await bb.sdk.environments.get({ environmentId: thread.environmentId });
    if (path === null) throw refuse("This thread’s folder isn’t there yet.");
    const key = `session:${hostId}:${threadId}`;
    const sessionId = (await bb.storage.kv.get<string>(key)) ?? null;
    const opened = await host.call(
      "open",
      { folder: path, label: thread.title ?? "bb", sessionId },
      { hostId },
    );
    if (opened.isNew) await bb.storage.kv.set(key, opened.sessionId);
    return { link: linkTo(opened.sessionId), isNew: opened.isNew };
  }

  bb.rpc.register(rpcContract, {
    open({ threadId }) {
      const known = going.get(threadId);
      if (known !== undefined) return known;
      const task = open(threadId).finally(() => going.delete(threadId));
      going.set(threadId, task);
      return task;
    },
  });
}
