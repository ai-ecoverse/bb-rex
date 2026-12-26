import { experimental_defineHostEntry } from "@get-bb/plugin-sdk/host";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { hostContract } from "./lib/contract.ts";
import { openSession } from "./lib/rex.ts";

const execute = promisify(execFile);

export default experimental_defineHostEntry({
  contract: hostContract,
  handlers: {
    open: (asked, { signal }) =>
      openSession(asked, async (file, args) => {
        const { stdout } = await execute(file, [...args], { signal, timeout: 15_000 });
        return stdout;
      }),
  },
});
