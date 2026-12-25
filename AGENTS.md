# AGENTS.md

Guidance for coding agents working on the `BlockQuests` Vencord userplugin.

## Repository Layout

This repository is a standalone Vencord userplugin symlinked into a sibling Vencord checkout (`../Vencord/src/userplugins/blockQuests`):

- `index.tsx` — Plugin definition (`definePlugin`), all 22 Webpack patches across 4 configurable layers, error-safe `$self` helpers (`filterBadges`, `isBlockedSwitcherKey`), and `ModalHeaderButtons` (portals Vencord's native Favorite & GitHub header buttons into `.vc-plugin-modal-header`).
- `settings.ts` — `definePluginSettings` toggles (all enabled by default) and `syncCssFallback` for live toggling of the managed stylesheet.
- `styles.css` — Defensive `styles.css?managed` stylesheet.
- `tsconfig.json` *(gitignored, local only)* — Extends `../Vencord/tsconfig.json` so `esbuild` resolves `@api/*`, `@components/*`, `@utils/*`, and `@webpack/*` across the symlink. Do not commit this file; users who clone directly into `Vencord/src/userplugins/blockQuests` inherit Vencord's `tsconfig.json` automatically.

Keep `../Vencord` completely clean (`git status` should show no modified tracked files).

## Tooling & Build Loop

Always run build and validation commands from `../Vencord` using `pnpm` (never `npm`):

```bash
cd ../Vencord
pnpm test:ts        # TypeScript typecheck
pnpm build --dev    # Dev build (dist/vencordDesktopRenderer.js + desktop bundles)
pnpm lint           # oxlint (enforces GPL-3.0 license headers & sorted imports)
pnpm fmt:check      # oxfmt (checks CSS/JSON/YAML formatting)
```

For portable cross-platform `dist/` bundles (no Node/Vencord checkout needed on other machines), run `pnpm buildStandalone`.

### Vesktop Integration Quirks (macOS)

- Vesktop reads its custom Vencord path from `~/Library/Application Support/vesktop/state.json` under `"vencordDir"` (pointing to `../Vencord/dist`), **not** `settings.json`.
- Vencord plugin enabled state and settings live in `~/Library/Application Support/vesktop/settings/settings.json`.
- **Full restart required after rebuilds:** Vesktop's main process caches `vencordDesktopRenderer.js` in memory across in-page reloads (`Cmd+R`). Always quit and relaunch Vesktop after `pnpm build --dev` before testing changes.

## Authoring & Updating Webpack Patches

Read `../Vencord/.skills/authoring-plugins.md` and `../Vencord/.skills/discord-session.md` before writing or modifying patches.

1. **Never guess minified code or hardcode module IDs.** Only anchor on stable un-minified strings (store `displayName`, Flux action types, route/endpoint names, intl keys, or property names).
2. **Verify against live Discord Stable in Vesktop:**
   - Temporarily relaunch Vesktop with `--remote-debugging-port=9222` (binds locally to `127.0.0.1`).
   - Query `window.Vencord.Webpack.wreq.m` over CDP to confirm every `find` string matches **exactly 1** module, every replacement mutates the factory source, and every patched factory parses cleanly.
   - Verify **zero** `Patch by BlockQuests had no effect` warnings in console and **zero** `/quests/`, `/virtual-currency/`, or `/achievements/` HTTP requests on load.
   - **Always relaunch Vesktop normally (without `--remote-debugging-port`)** when finished and confirm port `9222` is closed.
3. **Error safety:** Wrap all `$self.*` helper methods called from inline patches in `try/catch` blocks so future Discord bundle updates never crash Vesktop.

## Architecture & Known Gotchas

The plugin uses 5 defense-in-depth layers:
1. **Managers, Stores & Network (`blockStoreAndNetwork`)** — Disables `QuestFetchManager`, `QuestManager` (heartbeats/auto-enroll), `QuestCompletionSurveyManager`, 30s ad-refresh polling, Quest action creators, and drops incoming payloads in `QuestStore`, `AdDeliveryStore`, and `BountyStore`.
2. **Navigation (`hideNavigation`)** — Removes Quests from the DM sidebar, `Alt+Up/Down` cycle, `GlobalDiscoverySidebar`, and Quick Switcher (`QUEST_HOME`, `QUEST_ORBS`, `SHOP_ORBS_TAB`).
3. **Quest Bar & Banners (`hideQuestBarAndBanners`)** — Replaces the lazy-loaded `QuestBar` with `() => null` (preventing its lazy chunks from loading), forces `isQuestBarVisible` to `false`, and hides `QuestChannelCallHeader`.
4. **Profile Badges & Orbs (`hideProfileBadges`, `hideOrbsPromos`)** — Filters `quest_completed`, `orb_profile_badge`, and `quest_*`/`orb_*` badges; blocks Virtual Currency & Orb Challenges API fetches; removes the Account Popout Orbs Wallet row, Orbs profile coachmark, `OrbWallet` popout, and Shop/Gift Orbs reward tags.
5. **Managed CSS (`useCssFallback`)** — Defensive stylesheet toggled via `enableStyle`/`disableStyle`.

### Gotchas to Avoid

- **No backreferences inside JS lookbehinds:** Patterns like `/(?<=for\(let (\i) in \i\)\{let \i=\i\.t1\[\1\])/` silently fail in V8 because lookbehinds match right-to-left. Match directly and preserve `$&` instead.
- **Avoid substring selectors for "quests" in CSS:** `"message-requests"` contains `"quests"`, so `[data-list-item-id*="quests"]` or `a[href*="quest"]` will accidentally hide **Message Requests**. Always use anchored selectors (`a[href^="/quest-home"]`, `[data-list-item-id$="___quests"]`).
- **Keep Flux store getters referentially stable:** Drop incoming Flux dispatches in `QuestStore` / `AdDeliveryStore` rather than returning a fresh `new Map()` or `[]` from getters on every call (which causes infinite `useStateFromStores` re-render loops).
- **Upstream Vencord PR note:** If porting this plugin to `src/plugins/blockQuests` in `Vendicated/Vencord`, remove `ModalHeaderButtons` (official plugins get header buttons automatically and Vencord bans raw DOM queries), register `Devs.BladeWDR` in `src/utils/constants.ts`, rename `index.tsx` to `index.ts`, and follow `../Vencord/CONTRIBUTING.md`.

## Git & Commit Style

- Include an `Assisted-by: <Model>` trailer in AI-assisted commit messages (never `Co-authored-by:`).
- Keep `README.md` and code comments concise and accurate.
