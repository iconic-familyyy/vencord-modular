import { definePluginSettings } from "@api/Settings";
import definePlugin, { OptionType } from "@utils/types";

import { startAuthorAvatar, stopAuthorAvatar } from "./author";
import { AUTHOR_NAME } from "./authorAvatar";
import { ModulesPanel } from "./panel";
import { startAll, stopAll } from "./registry";
import managedStyle from "./style.css?managed";

// A small, stable loader. Everything else (AntiCheatHelper and any module you add later) is a module file
// that can be imported or updated from this page without rebuilding or reinstalling Vencord.
const settings = definePluginSettings({
    panel: {
        type: OptionType.COMPONENT,
        component: () => <ModulesPanel />
    }
});

export default definePlugin({
    name: "ModuleLoader",
    description: "Loads extra modules (such as AntiCheatHelper) from files, so they can be added and updated without reinstalling Vencord.",
    authors: [{ name: AUTHOR_NAME, id: 0n }],
    enabledByDefault: true,
    settings,
    managedStyle,

    async start() {
        startAuthorAvatar();
        await startAll();
    },

    stop() {
        stopAuthorAvatar();
        void stopAll();
    }
});
