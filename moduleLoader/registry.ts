import * as DataStore from "@api/DataStore";

import bundled from "./bundledModules";

const KEY = "ModuleLoader_modules";
const LEGACY_PBAN_CODE = "PBanHelper_coreCode"; // the imported core of the previous single-plugin loader
const API = 1;

/** What a module file must evaluate to (see MODULES.md). */
export interface ModuleInstance {
    id?: string;
    name?: string;
    version?: string;
    api: number;
    start(): any;
    stop?(): any;
    SettingsPanel?: any;
}

interface Stored { code?: string; enabled?: boolean; fileName?: string; }

export interface ModuleInfo {
    id: string;
    name: string;
    version: string;
    source: "bundled" | "imported";
    hasBundled: boolean;
    fileName: string;
    enabled: boolean;
    status: "running" | "stopped" | "error";
    error: string;
    instance: ModuleInstance | null;
}

let stored: Record<string, Stored> = {};
const info = new Map<string, ModuleInfo>();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(l => l());
export const onChange = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };
export const getModules = () => [...info.values()].sort((a, b) => a.name.localeCompare(b.name));

const save = () => DataStore.set(KEY, stored);
const errMsg = (e: any) => String(e?.message ?? e);

/** Runs a module file. The file is trusted code: it gets full access to Discord, exactly like a normal plugin. */
function evaluate(code: string): ModuleInstance {
    const c = new Function("Vencord", code + "\n//# sourceURL=vencord-module.js")(Vencord);
    if (!c || typeof c !== "object" || c.api !== API || typeof c.start !== "function") {
        throw new Error(`Not a compatible module file (it must export { api: ${API}, start() }).`);
    }
    return c;
}

const idFromFile = (name: string) => name.replace(/\.module\.js$|\.js$/i, "").toLowerCase().replace(/[^a-z0-9_-]+/g, "-") || "module";

async function startModule(id: string) {
    const b = bundled.find(m => m.id === id);
    const st = stored[id] ?? {};
    const m: ModuleInfo = {
        id, name: id, version: "", source: st.code ? "imported" : "bundled", hasBundled: !!b, fileName: st.fileName ?? "",
        enabled: st.enabled !== false, status: "stopped", error: "", instance: null
    };
    info.set(id, m);
    if (!m.enabled) { emit(); return; }

    const candidates: ["imported" | "bundled", string][] = [];
    if (st.code) candidates.push(["imported", st.code]);
    if (b) candidates.push(["bundled", b.code]);
    for (const [label, code] of candidates) {
        try {
            const inst = evaluate(code);
            await inst.start();
            Object.assign(m, { instance: inst, name: inst.name ?? id, version: inst.version ?? "", source: label, status: "running" });
            if (m.error) m.error = `The imported file failed, so the bundled version is running instead:\n${m.error}`;
            emit();
            return;
        } catch (e) {
            console.error(`[ModuleLoader] ${id} (${label}) failed`, e);
            m.error += `${label}: ${errMsg(e)}\n`;
        }
    }
    m.status = "error";
    emit();
}

async function stopModule(id: string) {
    const m = info.get(id);
    if (!m) return;
    try { await m.instance?.stop?.(); } catch (e) { console.error(`[ModuleLoader] stopping ${id} failed`, e); }
    m.instance = null;
    if (m.status === "running") m.status = "stopped";
}

export async function startAll() {
    stored = (await DataStore.get<Record<string, Stored>>(KEY)) ?? {};
    // carry over a core that was imported into the old single-plugin loader
    const legacy = await DataStore.get<string>(LEGACY_PBAN_CODE);
    if (legacy && !stored.pbanhelper?.code) {
        stored.pbanhelper = { ...stored.pbanhelper, code: legacy, fileName: "pbanhelper-core.js (imported earlier)" };
        await save();
    }
    const ids = new Set<string>([...bundled.map(b => b.id), ...Object.keys(stored).filter(k => stored[k].code)]);
    for (const id of ids) await startModule(id);
}

export async function stopAll() {
    for (const id of [...info.keys()]) await stopModule(id);
    info.clear();
}

export async function setEnabled(id: string, on: boolean) {
    stored[id] = { ...stored[id], enabled: on };
    await save();
    if (on) await startModule(id); else { await stopModule(id); const m = info.get(id); if (m) m.enabled = false; }
    emit();
}

/** Adds a module from a file, or replaces the module with the same id (= updating it). */
export async function importModule(fileName: string, code: string): Promise<string> {
    const inst = evaluate(code); // validates before anything is saved
    const id = String(inst.id || idFromFile(fileName)).toLowerCase();
    const existed = info.has(id);
    await stopModule(id);
    stored[id] = { code, fileName, enabled: true };
    await save();
    await startModule(id);
    const m = info.get(id)!;
    return `${existed ? "Updated" : "Added"} ${m.name}${m.version ? ` v${m.version}` : ""} (${m.status}). Press Ctrl+R to reload Discord so every message picks it up.`;
}

/** Imported-only modules are deleted; modules that ship in the build go back to their bundled version. */
export async function removeOrReset(id: string) {
    await stopModule(id);
    const hadBundled = bundled.some(b => b.id === id);
    const enabled = stored[id]?.enabled;
    delete stored[id];
    if (hadBundled && enabled === false) stored[id] = { enabled: false };
    await save();
    if (hadBundled) await startModule(id); else { info.delete(id); emit(); }
}
