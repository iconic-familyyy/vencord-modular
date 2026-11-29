# Vencord modular kit (auto-updating Vencord + modules)

What you get:
* **Vencord that updates itself.** A free GitHub robot rebuilds the newest official Vencord every 6 hours and publishes it;
  your browser (Tampermonkey) installs the new version automatically.
* **Modules.** AntiCheatHelper (and anything you add later) are separate files you import in Discord's settings.
  Updating or adding one never needs a Vencord reinstall.

## One-time setup (about 15 minutes)

1. **Make a free GitHub account** at https://github.com/signup (skip if you have one).
2. **Create a repository.** Click the **+** at the top right -> **New repository**.
   Name it `vencord-modular`, choose **Public** (needed so your browser can download it without logging in),
   do not tick any extra boxes, click **Create repository**.
3. **Unzip this kit** on your computer.
4. **Upload it.** On the new empty repository page click **uploading an existing file**.
   Open the unzipped folder and drag **everything inside it** (the folders `moduleLoader`, `scripts`, `examples`,
   `.github` and the files README.md, MODULES.md) into the browser window. Wait until the uploads finish, then click
   **Commit changes**.
   *If you do not see a `.github` folder in the list afterwards* (some computers hide it): click **Add file -> Create new file**,
   type `.github/workflows/build.yml` as the file name (typing the slashes makes the folders), open `.github/workflows/build.yml`
   from the kit in Notepad, copy everything, paste it into GitHub, and **Commit changes**.
5. **Start the first build.** Open the **Actions** tab. If a green button says *I understand my workflows, go ahead and enable them*, click it.
   On the left click **Build Vencord (modular)**, then **Run workflow** (right side) -> **Run workflow**.
   After about 3-5 minutes it shows a green check. *If it shows a red X:* click it, open the step that failed, copy the error text and send it to Claude.
6. **Check the result.** Go back to the repository's main page; on the right under **Releases** there is one called **build**.
   It contains `Vencord.user.js`, `anticheathelper-lite.module.js` and a zip.
7. **Install Tampermonkey in Opera** (search "Tampermonkey" in Opera's add-ons).
   If it says user scripts are disabled, open `opera://extensions`, click **Details** on Tampermonkey and turn on **Allow user scripts**
   (or **Developer mode**).
8. **Switch off any other Vencord.** In `opera://extensions` disable the official Vencord and the unpacked one I gave you earlier.
   Two Vencords at once break each other. Optional but wise first: in Discord open AntiCheatHelper -> **Tools** -> **Export backup**.
9. **Install your build.** In the browser open
   `https://github.com/YOUR-GITHUB-NAME/vencord-modular/releases/download/build/Vencord.user.js`
   (replace YOUR-GITHUB-NAME). Tampermonkey shows an install page: click **Install**.
10. **Open Discord and press Ctrl+R.** Settings -> Plugins -> **ModuleLoader** is on, and AntiCheatHelper is listed in it.
    Set your channel IDs under AntiCheatHelper's **Setup** tab (this kit ships with empty IDs because the repository is public).
    If you exported a backup, import it under **Tools -> Backup**.

## How the updates work
* **Vencord:** every 6 hours the robot grabs the newest official Vencord (the latest `main`, which can be slightly ahead of the
  last numbered release), adds ModuleLoader and your modules, rebuilds, and replaces the **build** release. If nothing changed, it skips.
  If a build fails, the old release stays in place, so you are never left without a working one.
* **Tampermonkey** checks for a newer script about once a day. To check now: Tampermonkey icon -> **Dashboard** -> **Utilities** ->
  **Check for userscript updates** (menu names vary a little by version), then press Ctrl+R in Discord.
* **AntiCheatHelper updates:** either import the new `anticheathelper-lite.module.js` in Discord (ModuleLoader -> **Import module**, then Ctrl+R),
  or replace the file in `moduleLoader/prebuilt` on GitHub and let the robot rebuild.

## Adding more modules
See `MODULES.md`. In short: a module is one `.module.js` file; import it in ModuleLoader. To build your own, put its folder in
`moduleLoader/modules/` on GitHub and the robot produces the file. `examples/hello.module.js` is a ready-made test module.

## Good to know
* The robot is free, but GitHub switches off scheduled jobs on repositories with no activity for 60 days. If the **build** release
  stops updating, open the Actions tab and press **Run workflow** (or enable the schedule again).
* The userscript version of Vencord has no QuickCSS editor (a Vencord limitation); use the Stylus extension for custom CSS.
* Your AntiCheatHelper settings and history live in your browser, not on GitHub. Use **Tools -> Backup** before moving to a new browser or computer.
* Only import module files from people you trust: a module can do anything your Discord account can.
