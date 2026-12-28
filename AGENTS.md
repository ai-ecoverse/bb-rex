# bb-rex

bb plugin `rex` (package `bb-plugin-rex`, not on npm). Opens a thread's folder as a session in Rex on the machine the thread runs on; DoubbleVision uses it for "Terminal" in a thread's right sidebar.

GitHub: https://github.com/ai-ecoverse/bb-rex. Install: `bb plugin install git:github.com/ai-ecoverse/bb-rex`. Needs bb 0.52 or newer, and Rex on the machine.

Checks: `npm run typecheck`, `npm test`. `npm run build` is `bb plugin build .` and needs the bb CLI, so CI does not run it. `dist/` is never committed; bb builds on install.

`@get-bb/plugin-sdk` is pinned to exactly the SDK the latest stable bb ships (0.6.255 for bb 0.52.0). Renovate holds it and hono 5 through `github>ai-ecoverse/.github:bb-plugins`; bump the SDK by hand when a stable bb ships a newer one, and keep `engines.bbPluginSdk` in step.

Release: tag `vX.Y.Z` on a commit that is on `origin/main` and whose `package.json` has that version. Never move or delete a tag; ship a new version. Use `/opt/homebrew/bin/gh` for writes (the `gh` on PATH is a bot variant). There is no marketplace entry.
