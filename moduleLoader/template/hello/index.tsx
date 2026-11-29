// A complete example module. Copy this folder to modules/<yourname>/ and edit it.
// Imports from "@webpack/common", "@api/DataStore", "@api/MessageAccessories" and "@api/Notifications" work as usual.
import * as DataStore from "@api/DataStore";
import { addMessageAccessory, removeMessageAccessory } from "@api/MessageAccessories";
import { useState } from "@webpack/common";

const KEY = "hello_minWords";
let minWords = 40;

const wordCount = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);

function Settings() {
    const [v, setV] = useState(minWords);
    return (
        <div>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Show a word count under messages with at least this many words</div>
            <input
                type="number"
                min={1}
                value={v}
                style={{ width: 90 }}
                onChange={e => {
                    const n = Math.max(1, Number(e.currentTarget.value) || 1);
                    setV(n); minWords = n;
                    void DataStore.set(KEY, n);
                }}
            />
        </div>
    );
}

export default {
    id: "hello",           // unique id: importing another file with the same id UPDATES this module
    name: "Hello (example)",
    version: "1.0.0",
    api: 1,                // the loader's module API version

    async start() {
        minWords = (await DataStore.get<number>(KEY)) ?? 40;
        addMessageAccessory("HelloModule", (props: any) => {
            const n = wordCount(props.message?.content ?? "");
            return n >= minWords ? <div style={{ fontSize: 11, opacity: 0.6 }}>📏 {n} words</div> : null;
        });
    },

    stop() {
        removeMessageAccessory("HelloModule");
    },

    SettingsPanel: Settings
};
