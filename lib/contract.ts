import { defineRpcContract } from "@get-bb/plugin-sdk";
import { z } from "zod";

/** What the app asks the server for. */
export const rpcContract = defineRpcContract({
  open: {
    input: z.object({ threadId: z.string().min(1) }).strict(),
    output: z.object({ link: z.string(), isNew: z.boolean() }).strict(),
  },
});

/** What the server asks the thread's machine for. */
export const hostContract = defineRpcContract({
  open: {
    input: z
      .object({
        folder: z.string().min(1),
        label: z.string().min(1),
        /** The one opened last for the thread, which may have been closed since. */
        sessionId: z.string().nullable(),
      })
      .strict(),
    output: z.object({ sessionId: z.string(), isNew: z.boolean() }).strict(),
  },
});
