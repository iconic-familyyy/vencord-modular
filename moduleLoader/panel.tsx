import { useEffect, useState } from "@webpack/common";

import { getModules, importModule, onChange, removeOrReset, setEnabled } from "./registry";

const dot = { running: "#23a559", stopped: "#80848e", error: "#f23f42" } as const;

export function ModulesPanel() {
    const [, setV] = useState(0);
    const [msg, setMsg] = useState("");
    const [open, setOpen] = useState<string | null>(null);
    useEffect(() => {
        const off = onChange(() => setV((v: number) => v + 1));
        return () => { off(); };
    }, []);

    const mods = getModules();
    return (
        <div className="vc-ml">
            <div className="vc-ml-warn">
                Modules are full plugins: they can do anything your Discord account can. Only import files from someone you trust.
            </div>
            <div className="vc-ml-row">
                <label className="vc-ml-btn vc-ml-primary">
                    Import module (.js)
                    <input type="file" accept=".js,text/javascript" style={{ display: "none" }} onChange={async e => {
                        const f = e.currentTarget.files?.[0];
                        e.currentTarget.value = "";
                        if (!f) return;
                        try { setMsg(await importModule(f.name, await f.text())); }
                        catch (err: any) { setMsg("Import failed (nothing changed): " + (err?.message ?? err)); }
                    }} />
                </label>
                <span className="vc-ml-hint">Importing a file whose module id already exists updates that module.</span>
            </div>
            {msg && <div className="vc-ml-msg">{msg}</div>}

            {mods.map(m => (
                <div key={m.id} className="vc-ml-mod">
                    <div className="vc-ml-row">
                        <span className="vc-ml-dot" style={{ background: dot[m.status] }} />
                        <strong>{m.name}</strong>
                        {m.version && <span className="vc-ml-hint">v{m.version}</span>}
                        <span className="vc-ml-hint">{m.source === "imported" ? `imported file${m.fileName ? ` (${m.fileName})` : ""}` : "bundled with this build"}</span>
                        <span style={{ flex: 1 }} />
                        {m.instance?.SettingsPanel && m.status === "running" && (
                            <button className="vc-ml-btn" onClick={() => setOpen(open === m.id ? null : m.id)}>{open === m.id ? "Hide settings" : "Settings"}</button>
                        )}
                        <button className="vc-ml-btn" onClick={() => setEnabled(m.id, !m.enabled)}>{m.enabled ? "Disable" : "Enable"}</button>
                        {(m.source === "imported" || !m.hasBundled) && (
                            <button className="vc-ml-btn" title={m.hasBundled ? "Go back to the version bundled with this build" : "Remove this module"} onClick={() => removeOrReset(m.id)}>
                                {m.hasBundled ? "Use bundled" : "Remove"}
                            </button>
                        )}
                    </div>
                    {m.error && <pre className="vc-ml-err">{m.error}</pre>}
                    {open === m.id && m.instance?.SettingsPanel && <div className="vc-ml-settings"><m.instance.SettingsPanel /></div>}
                </div>
            ))}
            {!mods.length && <div className="vc-ml-hint">No modules yet.</div>}
        </div>
    );
}
