# BlockQuests (Vencord Userplugin)

A Vencord userplugin that completely removes Discord Quests and Discord Orbs from the client—including background network requests, stores, navigation entries, the floating Quest Bar, live stream/activity Quest banners, Orbs wallet/coachmarks, and profile badges.

## What It Blocks

All layers are enabled by default and can be toggled individually in plugin settings:

- **Store & Network Suppression**: Stops `QuestFetchManager`, `QuestManager` (heartbeats/auto-enroll), `QuestCompletionSurveyManager`, 30-second ad-refresh polling, Quest API action creators (`/quests/decision`, current quests, heartbeats, video progress, hero banners), and keeps `QuestStore`, `AdDeliveryStore`, and `BountyStore` empty.
- **Navigation & Discovery**: Removes Quests from the DM sidebar, `Alt+Up/Down` keyboard navigation, Discover sidebar, and `Cmd+K`/`Ctrl+K` Quick Switcher.
- **Quest Bar & Banners**: Prevents the lazy-loaded floating `QuestBar` (above the bottom-left account panel) from loading or rendering, forces `isQuestBarVisible` to `false`, and hides live stream/call Quest banners.
- **Profile Badges**: Filters `quest_completed`, `orb_profile_badge`, and other `quest_*`/`orb_*` badges from user profiles.
- **Discord Orbs**: Hides the Account Popout Orbs Wallet menu row, Orbs profile introduction coachmark, OrbWallet popout, Shop/Gift Orbs reward tags, and blocks Virtual Currency balance and Orb Challenges API fetches.
- **Managed CSS Fallback**: Applies a lightweight managed stylesheet (`styles.css?managed`) that cleans up automatically when disabled.

## Installation

Because Vencord does not load third-party plugins at runtime, installing a userplugin requires building Vencord from source.

### Prerequisites

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) (v22 or newer)
- [pnpm](https://pnpm.io/) (`npm install -g pnpm`)

### 1. Clone Vencord & Add `BlockQuests`

```bash
git clone https://github.com/Vendicated/Vencord
cd Vencord
pnpm install --frozen-lockfile

mkdir -p src/userplugins
git clone https://github.com/BladeWDR/vencord-block-quests src/userplugins/blockQuests
```

### 2. Build Vencord

```bash
pnpm build
```

*(For a browser extension build, run `pnpm buildWeb` instead. For a portable cross-platform `dist/` folder you can reuse across multiple Vesktop machines without Node/pnpm, run `pnpm buildStandalone`.)*

### 3. Load Your Build Into Discord

- **Vesktop (macOS / Linux / Windows):**
  1. Open **Vesktop Settings → Developer Settings → Vencord Location**.
  2. Click **Change** and select the `Vencord/dist` folder created in Step 2.
  3. **Fully quit and relaunch Vesktop** (do not use `Cmd+R` / `Ctrl+R`, as Vesktop caches the renderer bundle until a full restart).
- **Official Discord Desktop App (Stable / PTB / Canary):**
  1. Run `pnpm inject` inside the `Vencord` directory and choose your Discord installation.
  2. Fully restart Discord.
- **Browser Extension:**
  - Load `Vencord/dist/chromium-unpacked` (Chrome/Edge/Brave) or `Vencord/dist/firefox-unpacked` (Firefox) as an unpacked/temporary extension.

### 4. Enable the Plugin

1. Open **User Settings → Vencord → Plugins**.
2. Search for **BlockQuests**, toggle it **ON**, and restart Discord/Vesktop.
3. Click the gear icon on **BlockQuests** if you want to customize individual blocking layers (all are enabled by default).

## Updating

To update both Vencord and `BlockQuests`:

```bash
cd Vencord
git pull
pnpm install --frozen-lockfile
git -C src/userplugins/blockQuests pull
pnpm build
```

Then fully quit and relaunch Discord/Vesktop.

## Development (Symlinked Repo)

If you prefer keeping `vencord-block-quests` in a separate directory and symlinking it into Vencord:

```bash
ln -s /path/to/vencord-block-quests /path/to/Vencord/src/userplugins/blockQuests
```

Add a local (gitignored) `tsconfig.json` inside `vencord-block-quests` so `esbuild` resolves Vencord's path aliases across the symlink:

```json
{
    "extends": "../Vencord/tsconfig.json"
}
```

Then run `pnpm build --dev` in `/path/to/Vencord` and fully restart Vesktop to test changes.
