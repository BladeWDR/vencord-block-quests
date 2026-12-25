/*
 * Vencord, a modification for Discord's desktop app
 * Copyright (c) 2026 Vendicated and contributors
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see <https://www.gnu.org/licenses/>.
*/

import { definePluginSettings } from "@api/Settings";
import { disableStyle, enableStyle } from "@api/Styles";
import { OptionType } from "@utils/types";

import managedStyle from "./styles.css?managed";

export function syncCssFallback(enabled: boolean) {
    if (enabled) enableStyle(managedStyle);
    else disableStyle(managedStyle);
}

export const settings = definePluginSettings({
    blockStoreAndNetwork: {
        type: OptionType.BOOLEAN,
        description: "Block Quest API fetches, heartbeats, background managers, and keep Quest/Ad/Bounty stores empty",
        default: true,
        restartNeeded: true
    },
    hideNavigation: {
        type: OptionType.BOOLEAN,
        description: "Remove Quests from the DM sidebar, Alt+Up/Down cycle, Discover, and Quick Switcher",
        default: true,
        restartNeeded: true
    },
    hideQuestBarAndBanners: {
        type: OptionType.BOOLEAN,
        description: "Block the floating Quest Bar, live stream/activity Quest banners, and Quest overlays",
        default: true,
        restartNeeded: true
    },
    hideProfileBadges: {
        type: OptionType.BOOLEAN,
        description: "Hide Quest and Orbs badges on user profiles",
        default: true,
        restartNeeded: true
    },
    hideOrbsPromos: {
        type: OptionType.BOOLEAN,
        description: "Block Discord Orbs wallet menu, coachmarks, shop reward tags, and balance/challenge fetches",
        default: true,
        restartNeeded: true
    },
    useCssFallback: {
        type: OptionType.BOOLEAN,
        description: "Apply defensive CSS rules to hide residual Quest and Orbs UI elements",
        default: true,
        restartNeeded: false,
        onChange(value) {
            syncCssFallback(value);
        }
    }
});
