# Rex for bb

![A paper tyrannosaur tries to open a folder with its tiny arms](https://raw.githubusercontent.com/ai-ecoverse/bb-rex/main/docs/hero.webp)

Opens a bb thread's folder as a session in [Rex](https://www.superlogical.com/rex), on
the machine the thread runs on. DoubbleVision uses it for "Terminal" in a thread's
right sidebar.

A thread keeps its session: opening it again leads to the same one, as long as
Rex still has it. If the session was closed, a new one is made. The plugin never
closes sessions, and Rex keeps at most 64.

## RPC

`open` with `{ "threadId": "thr_…" }` answers

```json
{ "link": "rex://session/session:…", "isNew": false }
```

The link opens the session in Rex on any device that has the machine saved.

## Install

```sh
bb plugin install git:github.com/ai-ecoverse/bb-rex
```

It needs bb 0.52 or newer. To work on it from a local folder, run `npm install`
and `bb plugin install /path/to/bb-rex`.

Rex has to be installed on the machine. The plugin looks for `rex` on the path,
then for the one in Rex's server and in `/Applications/Rex.app`.

## Develop

```sh
npm run typecheck
npm test
npm run build
```

Try changes on a separate bb, with a Rex server of its own (`rex server run
--listen unix://…`, and `REX_SERVER` set to the same address for that bb).
