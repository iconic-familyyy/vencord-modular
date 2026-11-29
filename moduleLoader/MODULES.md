# Writing and adding modules

A **module** is one JavaScript file (`name.module.js`) that the ModuleLoader plugin runs.
Add or update one in Discord: Settings -> Plugins -> ModuleLoader -> **Import module (.js)**, then press Ctrl+R.
You never reinstall Vencord for this.

## What a module looks like
```tsx
// modules/mything/index.tsx
import { useState } from "@webpack/common";
export default {
    id: "mything",          // unique; importing a file with the same id UPDATES the module
    name: "My thing",
    version: "1.0.0",
    api: 1,                 // the loader's module API version
    async start() { /* turn things on */ },
    stop() { /* turn them off again */ },
    SettingsPanel: () => <div>Optional settings UI shown under the module's "Settings" button</div>
};
```
A complete working example is in `template/hello/index.tsx` (a ready-built copy is `examples/hello.module.js`).

## What you can import
`@webpack/common`: RestAPI, FluxDispatcher, UserStore, ChannelStore, GuildStore, GuildMemberStore, MessageStore,
SelectedChannelStore, SelectedGuildStore, AuthenticationStore, Alerts, React, useState, useEffect, useRef, useMemo, useCallback.
`@api/DataStore` (get, set, del, keys), `@api/MessageAccessories` (add/removeMessageAccessory), `@api/Notifications` (showNotification).
Anything else: use the global `Vencord` object directly, e.g. `Vencord.Api.*`, `Vencord.Webpack.*`, `Vencord.Settings`.

## Building a module file
**On GitHub (easiest):** put your folder at `moduleLoader/modules/<name>/` in your repo (Add file -> Upload files).
The Action builds `<name>.module.js` and attaches it to the "build" release; download it and import it. Modules in
that folder are also built into the next Vencord build, so they are there from the start.

**On your computer:** `git clone https://github.com/Vendicated/Vencord`, copy `moduleLoader` into `src/userplugins/`,
run `pnpm install` once, then `node src/userplugins/moduleLoader/build-modules.mjs <name>`.
The file appears in `src/userplugins/moduleLoader/dist-modules/`.

**Or ask Claude** to write the module and hand you the `.module.js` file to import.

## Safety
A module can do anything your Discord account can. Only import files from people you trust.
If a module crashes on start, the loader shows the error under it and every other module keeps running.
Updating a module that also ships bundled falls back to the bundled copy if the imported file fails.

## Ready-made module files (prebuilt)
Drop an already-built `something.module.js` into `moduleLoader/prebuilt/` and it is bundled into the next Vencord build as it is
(no source needed). The bundled AntiCheatHelper lite lives there.
