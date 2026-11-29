// Points the userscript's auto-update at THIS repo's release.
// usage: node scripts/patch-userscript.mjs <Vencord.user.js> <owner/repo> [release-tag]
import { readFileSync, writeFileSync } from "node:fs";

const [file, repo, tag = "build"] = process.argv.slice(2);
if (!file || !repo) throw new Error("usage: patch-userscript.mjs <file> <owner/repo> [tag]");
const url = `https://github.com/${repo}/releases/download/${tag}/Vencord.user.js`;

let s = readFileSync(file, "utf8");
s = s
    .replace(/^\/\/ @name\s+.*$/m, "// @name            Vencord (modular build)")
    .replace(/^\/\/ @namespace\s+.*$/m, `// @namespace       https://github.com/${repo}`)
    .replace(/^(\/\/ @version\s+.*)$/m, `$1\n// @updateURL       ${url}\n// @downloadURL     ${url}`);
if (!s.includes("@updateURL") || !s.includes("modular build")) throw new Error("Could not patch the userscript header");
writeFileSync(file, s);
console.log("userscript header patched ->", url);
