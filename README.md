# BlockQuests (Vencord Userplugin)

A Vencord userplugin that completely removes Discord Quests and Discord Orbs from the client—including background network requests, stores, navigation entries, the floating Quest Bar, live stream/activity Quest banners, Orbs wallet/coachmarks, and profile badges.

**Repository:** <https://github.com/BladeWDR/vencord-block-quests>

## What It Blocks

All layers are enabled by default and can be toggled individually in plugin settings:

- **Store & Network Suppression**: Stops `QuestFetchManager`, `QuestManager` (heartbeats/auto-enroll), `QuestCompletionSurveyManager`, 30-second ad-refresh polling, Quest API action creators (`/quests/decision`, current quests, heartbeats, video progress, hero banners), and keeps `QuestStore`, `AdDeliveryStore`, and `BountyStore` empty.
- **Navigation & Discovery**: Removes Quests from the DM sidebar, `Alt+Up/Down` keyboard navigation, Discover sidebar, and `Cmd+K`/`Ctrl+K` Quick Switcher.
- **Quest Bar & Banners**: Prevents the lazy-loaded floating `QuestBar` (above the bottom-left account panel) from loading or rendering, forces `isQuestBarVisible` to `false`, and hides live stream/call Quest banners.
- **Profile Badges**: Filters `quest_completed`, `orb_profile_badge`, and other `quest_*`/`orb_*` badges from user profiles.
- **Discord Orbs**: Hides the Account Popout Orbs Wallet menu row, Orbs profile introduction coachmark, OrbWallet popout, Shop/Gift Orbs reward tags, and blocks Virtual Currency balance and Orb Challenges API fetches.
- **Managed CSS Fallback**: Applies a lightweight managed stylesheet (`styles.css?managed`) that cleans up automatically when disabled.

## Setup with Vencord & Vesktop

1. Clone this repository directly into Vencord's `src/userplugins/blockQuests` directory:
   ```bash
   git clone https://github.com/BladeWDR/vencord-block-quests /path/to/Vencord/src/userplugins/blockQuests
   ```
   Or clone it elsewhere and symlink it:
   ```bash
   ln -s /path/to/vencord-block-quests /path/to/Vencord/src/userplugins/blockQuests
   ```
   *(If symlinked outside the Vencord repo, add a local gitignored `tsconfig.json` in this directory containing `{"extends": "../Vencord/tsconfig.json"}` so `esbuild` resolves Vencord's path aliases.)*
2. Build Vencord:
   ```bash
   cd /path/to/Vencord
   pnpm build --dev
   ```
3. In **Vesktop**, open **Settings → Developer Settings → Vencord Location**, select `/path/to/Vencord/dist`, and fully restart Vesktop.
4. Enable **BlockQuests** in **Settings → Vencord → Plugins** and restart Vesktop.
   *(Note: After rebuilding Vencord, fully quit and reopen Vesktop rather than using `Cmd+R`, since Vesktop's main process caches `vencordDesktopRenderer.js` until restart.)*
