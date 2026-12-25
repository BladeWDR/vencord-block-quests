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

import { useSettings } from "@api/Settings";
import { disableStyle } from "@api/Styles";
import { FavoriteButton, GithubButton } from "@components/settings/tabs/plugins/PluginModalButtons";
import definePlugin from "@utils/types";
import { ReactDOM, useLayoutEffect, useRef, useState } from "@webpack/common";

import { settings, syncCssFallback } from "./settings";
import managedStyle from "./styles.css?managed";

const REPO_URL = "https://github.com/BladeWDR/vencord-block-quests";

function ModalHeaderButtons() {
    const anchorRef = useRef<HTMLSpanElement>(null);
    const [headerEl, setHeaderEl] = useState<Element | null>(null);
    const pluginSettings = useSettings(["plugins.BlockQuests.isFavorite"]).plugins.BlockQuests;

    useLayoutEffect(() => {
        try {
            const el = anchorRef.current;
            const modal = el?.closest("[role='dialog']") ?? el?.closest(".vc-plugin-modal-content")?.parentElement?.parentElement;
            const header = modal?.querySelector(".vc-plugin-modal-header") ?? document.querySelector(".vc-plugin-modal-header");
            setHeaderEl(header);

            // Collapse the empty settingsAboutComponent wrapper so it adds no extra vertical gap
            const wrapper = el?.closest(".vc-plugin-modal-content > div") as HTMLElement | null;
            if (wrapper) wrapper.style.display = "none";
        } catch {
            setHeaderEl(null);
        }
    }, []);

    return (
        <>
            <span ref={anchorRef} style={{ display: "none" }} />
            {headerEl && ReactDOM.createPortal(
                <div className="vc-settings-modal-links">
                    <FavoriteButton
                        isFavorite={pluginSettings.isFavorite ?? false}
                        onClick={() => {
                            pluginSettings.isFavorite = !pluginSettings.isFavorite;
                        }}
                    />
                    <GithubButton
                        text="View source code"
                        href={REPO_URL}
                    />
                </div>,
                headerEl
            )}
        </>
    );
}

const BLOCKED_BADGE_IDS = new Set([
    "quest_completed",
    "orb_profile_badge"
]);

const BLOCKED_SWITCHER_KEYS = new Set([
    "QUEST_HOME",
    "QUEST_ORBS",
    "SHOP_ORBS_TAB"
]);

export default definePlugin({
    name: "BlockQuests",
    description: "Completely blocks Discord Quests and Orbs UI, badges, banners, navigation tabs, and background requests.",
    tags: ["Appearance", "Privacy", "Utility"],
    authors: [{ name: "BladeWDR", id: 103523528569028608n }],
    settings,
    settingsAboutComponent: ModalHeaderButtons,

    patches: [
        // --- Layer 1: Background Managers, Stores & Network Suppression ---

        // Prevent QuestFetchManager from scheduling startup, recurring, or game-change Quest fetches
        {
            find: 'location:"QuestFetchManager"',
            predicate: () => settings.store.blockStoreAndNetwork,
            replacement: [
                {
                    match: /(?<=_fetch\(\i\)\{)/,
                    replace: "return;"
                },
                {
                    match: /(?<=handlePostConnectionOpen=\(\)=>\{)/,
                    replace: "return;"
                },
                {
                    match: /(?<=handleRunningGamesChange=\(\)=>\{)/,
                    replace: "return;"
                },
                {
                    match: /(?<=handleUserSettingsProtoUpdate=\i=>\{)/,
                    replace: "return;"
                }
            ]
        },

        // Prevent QuestManager from tracking game/stream heartbeats or auto-enrolling quests
        {
            find: "~ initiateHeartbeat ->",
            predicate: () => settings.store.blockStoreAndNetwork,
            replacement: [
                {
                    match: /(?<=initiateHeartbeat=\(\i,\i,\i\)=>\{)/,
                    replace: "return;"
                },
                {
                    match: /(?<=syncHeartbeats\(\i,\i,\i\)\{)/,
                    replace: "return;"
                },
                {
                    match: /(?<=getState\(\)\.autoEnroll,)/,
                    replace: "_vcSkip=null;return;let "
                }
            ]
        },

        // Disable QuestCompletionSurveyManager
        {
            find: "questCompletionStates=new Map",
            predicate: () => settings.store.blockStoreAndNetwork,
            replacement: {
                match: /(?<=handleQuestStoreChange=\(\)=>\{)/,
                replace: "return;"
            }
        },

        // Keep QuestStore empty by dropping incoming Quest payload dispatches
        {
            find: 'displayName="QuestStore"',
            predicate: () => settings.store.blockStoreAndNetwork,
            replacement: [
                {
                    match: /(?<=QUESTS_FETCH_CURRENT_QUESTS_SUCCESS:function\(\i\)\{)/,
                    replace: "return!1;"
                },
                {
                    match: /(?<=QUESTS_FETCH_QUEST_TO_DELIVER_SUCCESS:function\(\i\)\{)/,
                    replace: "return!1;"
                },
                {
                    match: /(?<=QUESTS_FETCH_CLAIMED_QUESTS_SUCCESS:function\(\i\)\{)/,
                    replace: "return!1;"
                },
                {
                    match: /(?<=QUESTS_FETCH_EARNED_QUEST_TO_DELIVER_SUCCESS:function\(\i\)\{)/,
                    replace: "return!1;"
                },
                {
                    match: /(?<=QUESTS_USER_STATUS_UPDATE:function\(\i\)\{)/,
                    replace: "return!1;"
                }
            ]
        },

        // Keep AdDeliveryStore empty and block ad refreshes
        {
            find: 'displayName="AdDeliveryStore"',
            predicate: () => settings.store.blockStoreAndNetwork,
            replacement: [
                {
                    match: /(?<=canRefreshAd\(\i\)\{)/,
                    replace: "return!1;"
                },
                {
                    match: /(?<=QUESTS_FETCH_QUEST_TO_DELIVER_SUCCESS:function\(\i\)\{)/,
                    replace: "return!1;"
                },
                {
                    match: /(?<=QUESTS_FETCH_QUEST_HOME_HERO_SUCCESS:function\(\i\)\{)/,
                    replace: "return!1;"
                }
            ]
        },

        // Keep BountyStore empty
        {
            find: 'displayName="BountyStore"',
            predicate: () => settings.store.blockStoreAndNetwork,
            replacement: {
                match: /(?<=BOUNTIES_FETCH_QUEST_HOME_BOUNTIES_SUCCESS:function\(\i\)\{)/,
                replace: "return!1;"
            }
        },

        // Short-circuit Quest network action creators (current quests, ad decisions, hero, heartbeats, video progress, claimed)
        {
            find: 'recordQuestRequestAttempt("/quests/decision"',
            predicate: () => settings.store.blockStoreAndNetwork,
            replacement: [
                {
                    match: /async function \i\(\)\{if\(\i\.A\.isFetchingCurrentQuests\)return;/,
                    replace: "$&return;"
                },
                {
                    match: /async function \i\(\i,\i\)\{(?=let \i=arguments\.length>2.{0,120}recordQuestRequestAttempt\("\/quests\/decision")/,
                    replace: "$&return;"
                },
                {
                    match: /async function \i\(\)\{(?=let \i=\i\.p9\.QUEST_HOME_BANNER_DESKTOP;)/,
                    replace: "$&return;"
                },
                {
                    match: /async function \i\(\i\)\{(?=let\{questId:\i,streamKey:\i,applicationId:\i)/,
                    replace: "$&return;"
                },
                {
                    match: /async function \i\(\i,\i\)\{(?=await \i\.A\.post\(\{url:\i\.Rsh\.QUESTS_VIDEO_PROGRESS)/,
                    replace: "$&return;"
                },
                {
                    match: /async function \i\(\)\{(?=if\(!\i\.A\.isFetchingClaimedQuests\))/,
                    replace: "$&return;"
                },
                {
                    match: /async function \i\(\i,\i,\i\)\{(?=if\(\i\.A\.isFetchingEarnedQuestToDeliverByPlacement)/,
                    replace: "$&return;"
                }
            ]
        },

        // Stop the 30-second background ad-placement refresh loop
        {
            find: "2026-11-ad-refresh-immediate-on-focus",
            predicate: () => settings.store.blockStoreAndNetwork,
            replacement: {
                match: /function \i\(\i,\i,\i,\i,\i\)\{(?=if\(!\(!\(0,\i\.s\)\(\))/,
                replace: "$&return;"
            }
        },

        // Prevent questBar placement hook from triggering refreshes
        {
            find: 'callerSource:"questBar"',
            predicate: () => settings.store.blockStoreAndNetwork,
            replacement: {
                match: /function \i\(\i,\i\)\{(?=let \i=\(0,\i\.t\)\("quest-placement-refresh"\))/,
                replace: "$&return;"
            }
        },

        // --- Layer 2: Navigation, Sidebar, Discover & Quick Switcher ---

        // Remove the Quests tab from the DM sidebar
        {
            find: '"discord-shop"),',
            predicate: () => settings.store.hideNavigation,
            replacement: {
                match: /\(0,\i\.jsx\)\(\i,\{selected:\i\.startsWith\(\i\.BVt\.QUEST_HOME\)\},"quests"\)/,
                replace: "null"
            }
        },

        // Exclude QUEST_HOME from Alt+Up/Alt+Down DM navigation cycle
        {
            find: '"mod+alt+right"',
            predicate: () => settings.store.hideNavigation,
            replacement: {
                match: /,\i\.BVt\.QUEST_HOME(?=\]\.filter\()/,
                replace: ""
            }
        },

        // Ensure Quests never appears in GlobalDiscoverySidebar tabs
        {
            find: '"GlobalDiscoverySidebar"',
            predicate: () => settings.store.hideNavigation,
            replacement: {
                match: /(?<=GlobalDiscoverySidebar"\),\i=\i\.iy\.filter\()(\i)=>(\i!==\i\.GlobalDiscoveryTab\.GAMES\|\|\i)/,
                replace: "$1=>$1!==\"quests\"&&($2)"
            }
        },

        // Hide Quests and Orbs entries from Cmd+K / Ctrl+K Quick Switcher
        {
            find: ".SHOP_ORBS_TAB]:[",
            predicate: () => settings.store.hideNavigation,
            replacement: {
                match: /for\(let (\i) in (\i)\)\{let (\i)=\i\.t1\[\1\],/,
                replace: "$&_vcSkip;if($self.isBlockedSwitcherKey($1,$3))continue;let "
            }
        },

        // --- Layer 3: Floating Quest Bar, Stream/Activity Banners & Overlays ---

        // Prevent the lazy-loaded QuestBar above the bottom-left account panel from loading or rendering
        {
            find: 'name:"QuestBar",renderLoader:',
            predicate: () => settings.store.hideQuestBarAndBanners,
            replacement: {
                match: /\(0,\i\.\i\)\(\{createPromise:\(\)=>Promise\.all\(\[[^\]]+\]\)\.then\(\i\.bind\(\i,\d+\)\),webpackId:\d+,name:"QuestBar",renderLoader:\(\)=>null\}\)/,
                replace: "(()=>null)"
            }
        },

        // Defense-in-depth: force isQuestBarVisible to always return false
        {
            find: "quest_not_eligible_for_quests",
            predicate: () => settings.store.hideQuestBarAndBanners,
            replacement: {
                match: /function \i\(\i\)\{(?=let\{quest:\i\}=\i,\i=\(0,\i\.s\)\(\))/,
                replace: '$&return{isQuestBarVisible:!1,reason:"quest_not_eligible_for_quests"};'
            }
        },

        // Suppress Quest live stream / call header banner
        {
            find: '"QuestChannelCallHeader"',
            predicate: () => settings.store.hideQuestBarAndBanners,
            replacement: {
                match: /let \i=function\(\i\)\{(?=let \i=\(0,\i\.bG\)\(\[\i\.default\],\(\)=>\i\.default\.getCurrentUser\(\)\),.{0,220}QUEST_LIVE_STREAM)/,
                replace: "$&return null;"
            }
        },

        // --- Layer 4: Profile Badges & Discord Orbs Suppression ---

        // Filter out Quest and Orbs badges on user profiles
        {
            find: 'h:"quest_completed"',
            predicate: () => settings.store.hideProfileBadges,
            replacement: {
                match: /let (\i)=\i\?\.getBadges\(\)\?\?\[\];/,
                replace: "let $1=$self.filterBadges(arguments[0]?.getBadges()??[]);"
            }
        },

        // Block Virtual Currency (Orbs) balance & total-redeemed API fetches
        {
            find: ".VIRTUAL_CURRENCY_USER_BALANCE",
            predicate: () => settings.store.hideOrbsPromos,
            replacement: [
                {
                    match: /(?<=async function\(\)\{)(?=\i\.h\.dispatch\(\{type:"VIRTUAL_CURRENCY_BALANCE_FETCH"\}\))/,
                    replace: "return null;"
                },
                {
                    match: /(?<=async function\(\)\{)(?=\i\.h\.dispatch\(\{type:"VIRTUAL_CURRENCY_TOTAL_REDEEMED_FETCH"\}\))/,
                    replace: "return null;"
                }
            ]
        },

        // Block Orb Challenges list & unread-state API fetches
        {
            find: ".ORB_USER_CHALLENGES_LIST",
            predicate: () => settings.store.hideOrbsPromos,
            replacement: [
                {
                    match: /(?<=async function\(\i\)\{)(?=\i\.h\.dispatch\(\{type:"ORB_CHALLENGES_LIST_FETCH"\}\))/,
                    replace: "return null;"
                },
                {
                    match: /(?<=async function\(\)\{)(?=try\{let \i=await \i\.Bo\.get\(\{url:\i\.Rsh\.ORB_USER_CHALLENGES_UNREAD_STATE)/,
                    replace: "return null;"
                }
            ]
        },

        // Remove Orbs Wallet row from the Account Profile Popout and suppress Orbs profile coachmark
        {
            find: 'action:"PRESS_ORBS"',
            predicate: () => settings.store.hideOrbsPromos,
            replacement: [
                {
                    match: /function \i\(\i\)\{(?=let\{popoutContainerRef:\i,scrollerRef:\i,shouldScrollIntoView:\i,onCloseAccountPopout:\i\}=\i)/,
                    replace: "$&return null;"
                },
                {
                    match: /function \i\(\i\)\{(?=let\{targetElementRef:\i\}=\i,\i=\(0,\i\.A\)\(\i=>\i\.isOpen\),\[\i,\i\]=\(0,\i\.kn\)\(\i\?\[\]:\[\i\.M\.ORB_WALLET_PROFILE_INTRODUCTION_COACHMARK\])/,
                    replace: "$&return null;"
                }
            ]
        },

        // Suppress OrbWallet popout component itself
        {
            find: ".ORB_WALLET_VIEWED,",
            predicate: () => settings.store.hideOrbsPromos,
            replacement: [
                {
                    match: /function \i\(\i\)\{(?=let\{cardRef:\i,returnRef:\i,analyticsPage:\i=\i\.A\.ORB_WALLET)/,
                    replace: "$&return null;"
                },
                {
                    match: /function \i\(\i\)\{(?=let\{cardRef:\i,returnRef:\i,targetElementRef:\i,shouldShow:\i,analyticsPage:\i,onCloseWallet:\i\}=\i)/,
                    replace: "$&return null;"
                }
            ]
        },

        // Suppress "Earn X Orbs" promo tags on Shop/Gift cards
        {
            find: "?.metadata?.orbs_reward",
            predicate: () => settings.store.hideOrbsPromos,
            replacement: {
                match: /(?<=function\(\i\)\{)(?=let\{isGift:\i=!1\})/,
                replace: "return null;"
            }
        }
    ],

    start() {
        syncCssFallback(settings.store.useCssFallback);
    },

    stop() {
        disableStyle(managedStyle);
    },

    filterBadges(badges: Array<{ id?: string; }>) {
        try {
            if (!Array.isArray(badges)) return badges;
            return badges.filter(b => {
                const id = b?.id;
                if (typeof id !== "string") return true;
                if (BLOCKED_BADGE_IDS.has(id)) return false;
                return !/^(?:quest|orb)[_-]/i.test(id);
            });
        } catch {
            return badges;
        }
    },

    isBlockedSwitcherKey(key: string, value: unknown) {
        try {
            if (BLOCKED_SWITCHER_KEYS.has(key)) return true;
            if (typeof value === "string" && BLOCKED_SWITCHER_KEYS.has(value)) return true;
            return false;
        } catch {
            return false;
        }
    }
});
