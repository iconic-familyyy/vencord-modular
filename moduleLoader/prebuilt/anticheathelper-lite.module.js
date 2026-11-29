const __Frag = Symbol('frag');
const __h = (t, ...r) => Vencord.Webpack.Common.React.createElement(t === __Frag ? Vencord.Webpack.Common.React.Fragment : t, ...r);
"use strict";
var VModule = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // modules/pbanhelper/index.tsx
  var index_exports = {};
  __export(index_exports, {
    default: () => index_default
  });

  // sdk/shims/accessories.ts
  var A = () => Vencord.Api.MessageAccessories;
  var addMessageAccessory = (...a) => A().addMessageAccessory(...a);
  var removeMessageAccessory = (...a) => A().removeMessageAccessory(...a);

  // sdk/shims/notifications.ts
  var showNotification = (...a) => Vencord.Api.Notifications.showNotification(...a);

  // sdk/shims/webpack-common.ts
  var C = () => Vencord.Webpack.Common;
  var lazy = (name) => new Proxy({}, {
    get: (_t, key) => {
      const o = C()[name];
      const v = o?.[key];
      return typeof v === "function" ? v.bind(o) : v;
    }
  });
  var hook = (name) => (...a) => C()[name](...a);
  var RestAPI = lazy("RestAPI");
  var FluxDispatcher = lazy("FluxDispatcher");
  var UserStore = lazy("UserStore");
  var ChannelStore = lazy("ChannelStore");
  var GuildStore = lazy("GuildStore");
  var GuildMemberStore = lazy("GuildMemberStore");
  var MessageStore = lazy("MessageStore");
  var SelectedChannelStore = lazy("SelectedChannelStore");
  var SelectedGuildStore = lazy("SelectedGuildStore");
  var AuthenticationStore = lazy("AuthenticationStore");
  var Alerts = lazy("Alerts");
  var React = lazy("React");
  var useState = hook("useState");
  var useEffect = hook("useEffect");
  var useRef = hook("useRef");
  var useMemo = hook("useMemo");
  var useCallback = hook("useCallback");

  // sdk/shims/datastore.ts
  var D = () => Vencord.Api.DataStore;
  var get = (key) => D().get(key);
  var set = (key, value) => D().set(key, value);

  // modules/pbanhelper/state.ts
  var state_exports = {};
  __export(state_exports, {
    addHistory: () => addHistory,
    addMissed: () => addMissed,
    busyText: () => busyText,
    clearHistory: () => clearHistory,
    clearMissed: () => clearMissed,
    clearTerminated: () => clearTerminated,
    clearUnbanned: () => clearUnbanned,
    cooldownUntil: () => cooldownUntil,
    emit: () => emit,
    exportAll: () => exportAll,
    handled: () => handled,
    history: () => history,
    inflight: () => inflight,
    isBusyKey: () => isBusyKey,
    isMuted: () => isMuted,
    jobStatus: () => jobStatus,
    latestForUser: () => latestForUser,
    loadState: () => loadState,
    markHandled: () => markHandled,
    markTerminated: () => markTerminated,
    markUnbanned: () => markUnbanned,
    missed: () => missed,
    muteRemaining: () => muteRemaining,
    onChange: () => onChange,
    resetHandled: () => resetHandled,
    resetTimers: () => resetTimers,
    restoreAll: () => restoreAll,
    saveTracker: () => saveTracker,
    saveWaves: () => saveWaves,
    setMuted: () => setMuted,
    setStatus: () => setStatus,
    terminated: () => terminated,
    tracker: () => tracker,
    trackerDelta: () => trackerDelta,
    unbanned: () => unbanned,
    useStoreVersion: () => useStoreVersion,
    userKey: () => userKey,
    waves: () => waves
  });
  var TRACKER_KEY = "PBanHelper_tracker";
  var WAVES_KEY = "PBanHelper_waves";
  var UNBANNED_KEY = "PBanHelper_unbanned";
  var HANDLED_KEY = "PBanHelper_handled";
  var HISTORY_KEY = "PBanHelper_history";
  var TERMINATED_KEY = "PBanHelper_terminated";
  var MISSED_KEY = "PBanHelper_missed";
  var handled = {};
  var missed = [];
  var history = [];
  var terminated = {};
  var unbanned = {};
  var tracker = { count: null, periodEnd: null, syncedAt: 0, syncMsgTs: 0, seen: [] };
  var waves = [];
  var inflight = /* @__PURE__ */ new Map();
  var jobStatus = /* @__PURE__ */ new Map();
  var cooldownUntil = /* @__PURE__ */ new Map();
  var mutedUntil = 0;
  var listeners = /* @__PURE__ */ new Set();
  var emit = () => listeners.forEach((l) => l());
  var onChange = (cb) => {
    listeners.add(cb);
    return () => {
      listeners.delete(cb);
    };
  };
  function useStoreVersion() {
    const [, setV] = useState(0);
    useEffect(() => {
      const l = () => setV((v) => v + 1);
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    }, []);
  }
  var userKey = (o) => o.userId || "u:" + o.username.toLowerCase();
  async function loadState() {
    handled = await get(HANDLED_KEY) ?? {};
    history = await get(HISTORY_KEY) ?? [];
    terminated = await get(TERMINATED_KEY) ?? {};
    unbanned = await get(UNBANNED_KEY) ?? {};
    missed = await get(MISSED_KEY) ?? [];
    tracker = { ...tracker, ...await get(TRACKER_KEY) ?? {} };
    waves = await get(WAVES_KEY) ?? [];
    for (const w of waves) if (w.status === "running") w.status = "stopped";
    emit();
  }
  function latestForUser(key, exceptMessageId) {
    let best;
    for (const [id, h] of Object.entries(handled)) {
      if (id === exceptMessageId || h.key !== key) continue;
      if (!best || h.time > best.time) best = { ...h, messageId: id };
    }
    return best;
  }
  async function markHandled(messageId, entry) {
    handled = { ...handled, [messageId]: entry };
    if (entry.status === "banned" || entry.status === "already") await resolveMissed(entry.key);
    const ids = Object.keys(handled);
    if (ids.length > 2e3) {
      ids.sort((a, b) => handled[a].time - handled[b].time).slice(0, ids.length - 2e3).forEach((k) => delete handled[k]);
    }
    await set(HANDLED_KEY, handled);
    emit();
  }
  async function resetHandled(messageId) {
    const { [messageId]: _, ...rest } = handled;
    handled = rest;
    await set(HANDLED_KEY, handled);
    emit();
  }
  async function markTerminated(key, entry) {
    terminated = { ...terminated, [key]: entry };
    await set(TERMINATED_KEY, terminated);
    await resolveMissed(key);
    emit();
  }
  async function addMissed(entry) {
    missed = [...missed.filter((m) => m.id !== entry.id), entry].slice(-5e3);
    await set(MISSED_KEY, missed);
    emit();
  }
  async function resolveMissed(key) {
    if (!missed.some((m) => m.key === key && !m.resolved)) return;
    const now = Date.now();
    missed = missed.map((m) => m.key === key && !m.resolved ? { ...m, resolved: now } : m);
    await set(MISSED_KEY, missed);
    emit();
  }
  async function clearMissed() {
    missed = [];
    await set(MISSED_KEY, missed);
    emit();
  }
  async function clearTerminated(key) {
    const { [key]: _, ...rest } = terminated;
    terminated = rest;
    await set(TERMINATED_KEY, terminated);
    emit();
  }
  async function markUnbanned(messageId, entry) {
    unbanned = { ...unbanned, [messageId]: entry };
    await set(UNBANNED_KEY, unbanned);
    emit();
  }
  async function clearUnbanned(messageId) {
    const { [messageId]: _, ...rest } = unbanned;
    unbanned = rest;
    await set(UNBANNED_KEY, unbanned);
    emit();
  }
  async function saveTracker(patch) {
    tracker = { ...tracker, ...patch };
    await set(TRACKER_KEY, tracker);
    emit();
  }
  async function trackerDelta(delta, msgId) {
    if (tracker.seen.includes(msgId)) return;
    const seen = [...tracker.seen, msgId].slice(-300);
    await saveTracker({ seen, count: tracker.count === null ? null : Math.max(0, tracker.count + delta) });
  }
  async function saveWaves() {
    waves = waves.slice(-30);
    await set(WAVES_KEY, waves);
    emit();
  }
  function exportAll() {
    return { version: 3, handled, history, terminated, unbanned, tracker, waves, missed };
  }
  async function restoreAll(o) {
    if (!o || typeof o !== "object") throw new Error("Not a backup file.");
    if (o.handled && typeof o.handled === "object") await set(HANDLED_KEY, o.handled);
    if (Array.isArray(o.history)) await set(HISTORY_KEY, o.history);
    if (o.terminated && typeof o.terminated === "object") await set(TERMINATED_KEY, o.terminated);
    if (o.unbanned && typeof o.unbanned === "object") await set(UNBANNED_KEY, o.unbanned);
    if (o.tracker && typeof o.tracker === "object") await set(TRACKER_KEY, o.tracker);
    if (Array.isArray(o.waves)) await set(WAVES_KEY, o.waves);
    if (Array.isArray(o.missed)) await set(MISSED_KEY, o.missed);
    await loadState();
  }
  async function addHistory(entry) {
    history = [...history, entry].slice(-3e3);
    await set(HISTORY_KEY, history);
    emit();
  }
  async function clearHistory() {
    history = [];
    await set(HISTORY_KEY, history);
    emit();
  }
  function setStatus(jobId, text) {
    jobStatus.set(jobId, text);
    emit();
  }
  function isBusyKey(key) {
    for (const v of inflight.values()) if (v.key === key) return true;
    return (cooldownUntil.get(key) ?? 0) > Date.now();
  }
  function busyText(key, messageId) {
    let other = "";
    for (const [jobId, v] of inflight) {
      if (v.key !== key) continue;
      const t = jobStatus.get(jobId) ?? "Working\u2026";
      if (v.messageId === messageId) return t;
      other = `Same player queued via another alert: ${t}`;
    }
    return other || ((cooldownUntil.get(key) ?? 0) > Date.now() ? "Just finished\u2026" : "");
  }
  var ticker;
  var isMuted = () => Date.now() < mutedUntil;
  var muteRemaining = () => Math.max(0, Math.ceil((mutedUntil - Date.now()) / 1e3));
  function setMuted(until) {
    mutedUntil = until;
    emit();
    if (isMuted() && !ticker) {
      ticker = setInterval(() => {
        emit();
        if (!isMuted()) {
          clearInterval(ticker);
          ticker = void 0;
        }
      }, 1e3);
    }
  }
  function resetTimers() {
    if (ticker) clearInterval(ticker);
    ticker = void 0;
  }

  // modules/pbanhelper/schema.ts
  var TABS = ["Setup", "Sending", "Safety", "Queue", "Tracker", "Notifications", "Tools"];
  var DEFS = [
    // ---- Setup ----
    { key: "alertsChannelId", tab: "Setup", type: "text", label: "Alerts channel ID", desc: "Where the webhook flags are posted.", default: "1464715896110190764" },
    { key: "commandChannelId", tab: "Setup", type: "text", label: "Command channel ID", desc: "A channel where YOU can use the bot's slash commands. Commands are sent there; you never need to open it.", default: "820289869393297448" },
    { key: "botName", tab: "Setup", type: "text", label: "Bot application name", desc: "The app that owns /remote, /ticket and /view_ticketstats.", default: "Holger Danske" },
    { key: "lookupBotName", tab: "Setup", type: "text", label: "Lookup bot name", desc: "Used for /roblox user when a status check fails (usually means the Roblox account is terminated).", default: "heist" },
    { key: "alertTitles", tab: "Setup", type: "text", label: "Alert title keywords", desc: "Comma-separated. Embeds whose title contains one of these get the toolbar.", default: "High-Risk Player" },
    // ---- Sending ----
    { key: "reasonPresets", tab: "Sending", type: "text", label: "Reason presets", desc: "Comma-separated. One = single button, several = dropdown. The first is the default.", default: "Exploit" },
    { key: "punishment", tab: "Sending", type: "text", label: "Punishment for /ticket record", default: "pban" },
    { key: "unbanReason", tab: "Sending", type: "text", label: "Reason used when unbanning", desc: "Used by the Unban button.", default: "False ban" },
    { key: "reporterId", tab: "Sending", type: "text", label: "Reporter user ID", desc: "Leave empty to use your own account.", default: "" },
    {
      key: "confirmMode",
      tab: "Sending",
      type: "select",
      label: "Approval before commands are sent",
      default: "every",
      options: [
        { label: "Ask before EVERY command (shows the exact values)", value: "every" },
        { label: "Ask only before the ban", value: "ban" },
        { label: "Never ask (fully automatic)", value: "none" }
      ]
    },
    { key: "dryRun", tab: "Sending", type: "bool", label: "Dry run", desc: "Build and validate every command, show it, but send NOTHING.", default: false },
    // ---- Safety ----
    { key: "strictId", tab: "Safety", type: "bool", label: "Require Roblox ID and cross-check it", desc: "The alert's ID must match the User ID in the bot's replies.", default: true },
    { key: "overrideTempBans", tab: "Safety", type: "bool", label: "Override temporary bans with a permanent ban", desc: "If the player already has an active TEMPORARY ban, the permanent ban is applied anyway. Permanent bans are left alone.", default: true },
    { key: "dimHandled", tab: "Safety", type: "bool", label: "Dim duplicate alerts of handled players", desc: "Duplicates of a banned / already-banned player lose their ban button and are dimmed.", default: true },
    { key: "unbanCheckEnabled", tab: "Safety", type: "bool", label: "Check the unban log for old alerts", desc: "If the player was unbanned after the alert, you are notified and the ban is NOT sent.", default: true },
    { key: "unbanLogChannelId", tab: "Safety", type: "text", label: "Unban log channel ID", desc: "The channel where unbans are logged (for example #ingame-logs). Required for old alerts while the check is on.", default: "" },
    { key: "unbanCheckMinAgeDays", tab: "Safety", type: "number", min: 0, max: 3650, label: "Only check alerts at least this many days old", default: 365 },
    { key: "lookupTimeoutSec", tab: "Safety", type: "number", min: 5, max: 120, label: "Terminated-account lookup timeout (seconds, per try)", default: 35 },
    // ---- Queue ----
    { key: "statusGapMs", tab: "Queue", type: "number", min: 0, max: 6e5, label: "Minimum gap between /remote status commands (ms)", desc: "Counted from the moment the previous status REPLY arrived (not from when it was sent). Status is the first step of every alert, so this is the rate-limit protection.", default: 5e3 },
    { key: "stepDelayMs", tab: "Queue", type: "number", min: 0, max: 6e5, label: "Delay between each step (ms)", desc: "Pause between every bot command: status → delay → ban → delay → ticket log → delay → next alert's status. Counted from the moment the previous reply arrived. It does not replace the status gap above: before the next alert starts, the status gap is still waited for if this delay did not already cover it. 0 = off.", default: 2e3 },
    { key: "maxTries", tab: "Queue", type: "number", min: 1, max: 6, label: "Tries per step", desc: "If the bot does not respond, the step is retried up to this many times in total.", default: 3 },
    { key: "replyTimeoutSec", tab: "Queue", type: "number", min: 5, max: 120, label: "Seconds to wait for a bot reply (per try)", default: 20 },
    { key: "pauseAfterFailures", tab: "Queue", type: "number", min: 0, max: 50, label: "Pause the queue after this many failures in a row", desc: "0 = never pause. Protects you when the bot is down. Resume with the \u25B6 button.", default: 5 },
    // ---- Tracker ----
    { key: "showWidget", tab: "Tracker", type: "bool", label: "Show the corner widget in the alerts channel", desc: "Ticket counter, queue length and pause button.", default: true },
    {
      key: "widgetCorner",
      tab: "Tracker",
      type: "select",
      label: "Widget corner",
      default: "bottom-right",
      options: [
        { label: "Bottom right", value: "bottom-right" },
        { label: "Bottom left", value: "bottom-left" },
        { label: "Top right", value: "top-right" },
        { label: "Top left", value: "top-left" }
      ]
    },
    { key: "trackerEnabled", tab: "Tracker", type: "bool", label: "Ticket counter", desc: "+1 for every /ticket record you make (also ones you type yourself), -1 for deleted records, and set to Total tickets whenever /view_ticketstats is used.", default: true },
    { key: "autoSyncTracker", tab: "Tracker", type: "bool", label: "Auto-sync the counter", desc: "Runs /view_ticketstats at startup and whenever the quota period ends (the counter resets then).", default: true },
    { key: "startupCheck", tab: "Tracker", type: "bool", label: "Run a quiet setup check at startup", desc: "Shows a warning if a channel/bot/command can't be found.", default: true },
    // ---- Notifications ----
    { key: "muteSeconds", tab: "Notifications", type: "number", min: 5, max: 3600, label: "Mute button duration (seconds)", desc: "The \u{1F515} button hides notifications and keeps them hidden for this long. Errors and warnings still show.", default: 60 },
    { key: "showProgress", tab: "Notifications", type: "bool", label: "Show progress toasts", desc: "Also show Sending\u2026 / Status\u2026 toasts, not just the final result.", default: false },
    { key: "soundOnFinish", tab: "Notifications", type: "bool", label: "Play a sound when a run finishes or fails", default: false },
    { key: "desktopNotify", tab: "Notifications", type: "bool", label: "Desktop notifications", default: false },
    { key: "notifyOnNewAlert", tab: "Notifications", type: "bool", label: "Alert me when a new flag appears", desc: "Only while the alerts channel is open.", default: false },
    { key: "notifyKeywords", tab: "Notifications", type: "text", label: "Keywords for new-flag alerts", default: "CRITICAL" }
  ];
  var store = {};
  for (const d of DEFS) store[d.key] = d.default;
  var settings = { store };
  var SETTINGS_KEY = "PBanHelper_settings2";
  function coerce(d, v) {
    if (d.type === "number") {
      let n = Number(v);
      if (!Number.isFinite(n)) n = Number(d.default);
      if (d.min !== void 0) n = Math.max(d.min, n);
      if (d.max !== void 0) n = Math.min(d.max, n);
      return n;
    }
    if (d.type === "bool") return !!v;
    return String(v ?? "").trim();
  }
  async function loadSettings() {
    const saved = await get(SETTINGS_KEY) ?? {};
    const legacy = (typeof Vencord !== "undefined" ? Vencord.Settings?.plugins?.PBanHelper : null) ?? {};
    for (const d of DEFS) {
      const v = saved[d.key] ?? legacy[d.key];
      store[d.key] = v === void 0 || v === null || typeof v !== typeof d.default ? d.default : coerce(d, v);
    }
    if (saved.statusGapMs === void 0 && typeof saved.banGapMs === "number") store.statusGapMs = coerce(DEFS.find((d) => d.key === "statusGapMs"), saved.banGapMs);
  }
  async function saveSetting(key, value) {
    const d = DEFS.find((x) => x.key === key);
    store[key] = d ? coerce(d, value) : value;
    await set(SETTINGS_KEY, { ...store });
    emit();
  }
  var getPresets = () => {
    const p = String(store.reasonPresets ?? "").split(",").map((x) => x.trim()).filter(Boolean);
    return p.length ? p : ["Exploit"];
  };
  var kwMatch = (text, csv) => {
    const t = (text ?? "").toLowerCase();
    return String(csv ?? "").split(",").map((k) => k.trim().toLowerCase()).filter(Boolean).some((k) => t.includes(k));
  };

  // modules/pbanhelper/bot.ts
  var Cancelled = class extends Error {
    constructor() {
      super("Cancelled");
    }
  };
  var NoResponse = class extends Error {
  };
  var BotError = class extends Error {
    constructor(text) {
      super("Bot error: " + text);
      this.text = text;
    }
    text;
  };
  var sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  var checkCancel = (c) => {
    if (c.cancelled) throw new Cancelled();
  };
  var ERR_RE = /\b(error|not found|failed|invalid|cannot|can't|couldn't|denied|no permission|unknown|cooldown|forbidden|unauthori[sz]ed|rate.?limit)\b/i;
  var toSnowflake = (ms) => BigInt(ms) - 1420070400000n << 22n;
  var stripMd = (s) => s.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[`*]/g, "").trim();
  var norm = (s) => s.toLowerCase().replace(/\s/g, "");
  var errText = (e) => {
    try {
      return e?.body?.message ?? JSON.parse(e?.text)?.message ?? e?.text ?? String(e?.message ?? e);
    } catch {
      return String(e?.message ?? e);
    }
  };
  var cache = null;
  async function loadIndex(channelId) {
    if (cache && cache.channelId === channelId && Date.now() - cache.time < 5 * 6e4) return cache.value;
    const channel = ChannelStore.getChannel(channelId);
    if (!channel) throw new Error("Command channel not found. Check the channel ID in the settings (you must be able to see that channel).");
    const guildId = channel.guild_id || void 0;
    const apps = [];
    const commands = [];
    const merge = (body) => {
      for (const a of body?.applications ?? []) if (!apps.some((x) => x.id === a.id)) apps.push(a);
      for (const c of body?.application_commands ?? []) if (!commands.some((x) => x.id === c.id)) commands.push(c);
    };
    let ok = false;
    const tryGet = async (url) => {
      try {
        merge((await RestAPI.get({ url })).body);
        ok = true;
        return true;
      } catch {
        return false;
      }
    };
    if (!(guildId && await tryGet(`/guilds/${guildId}/application-command-index`))) await tryGet(`/channels/${channelId}/application-command-index`);
    await tryGet("/users/@me/application-command-index");
    if (!ok) throw new Error("Could not load the command list from Discord.");
    const value = { guildId, apps, commands };
    cache = { channelId, time: Date.now(), value };
    return value;
  }
  var findApp = (idx, name) => {
    const want = name.trim().toLowerCase();
    return idx.apps.find((a) => a.name?.toLowerCase() === want) ?? idx.apps.find((a) => a.name?.toLowerCase().includes(want));
  };
  async function resolveBot(channelId) {
    const idx = await loadIndex(channelId);
    const app = findApp(idx, settings.store.botName);
    const pick = (name) => idx.commands.find((c) => c.name === name && (!app || c.application_id === app.id));
    const remote = pick("remote"), ticket = pick("ticket");
    if (!remote || !ticket) {
      throw new Error(`Could not find /remote and /ticket${app ? ` from "${app.name}"` : ` (no application named "${settings.store.botName}")`}. Check the bot name in the settings.`);
    }
    const stats = idx.commands.find((c) => c.name === "view_ticketstats" && c.application_id === remote.application_id);
    return { guildId: idx.guildId, appId: remote.application_id, appName: app?.name ?? "?", remote, ticket, stats };
  }
  async function resolveLookup(channelId) {
    const idx = await loadIndex(channelId);
    const app = findApp(idx, settings.store.lookupBotName);
    if (!app) throw new Error(`Could not find an app named "${settings.store.lookupBotName}" among your commands (is it added to your account?).`);
    const roblox = idx.commands.find((c) => c.application_id === app.id && c.name === "roblox");
    if (!roblox) throw new Error(`"${app.name}" has no /roblox command.`);
    return { guildId: idx.guildId, appId: app.id, appName: app.name, roblox };
  }
  var validName = (u) => /^[A-Za-z0-9_]{3,40}$/.test(u ?? "");
  function buildOptions(cmd, sub, values, relaxed = false) {
    const subCmd = sub ? cmd.options?.find((o) => o.type === 1 && o.name === sub) : null;
    if (sub && !subCmd) throw new Error(`/${cmd.name} has no "${sub}" subcommand (it has: ${(cmd.options ?? []).map((o) => o.name).join(", ") || "none"}).`);
    const schema = (sub ? subCmd.options : cmd.options) ?? [];
    const opts = [];
    for (const [name, raw] of Object.entries(values)) {
      const o = schema.find((x) => x.name.toLowerCase() === name.toLowerCase());
      if (!o) throw new Error(`/${cmd.name} ${sub} has no option "${name}" (options: ${schema.map((s) => s.name).join(", ")}).`);
      let value = raw;
      if (o.choices?.length) {
        const c = o.choices.find((ch) => String(ch.value).toLowerCase() === raw.toLowerCase() || String(ch.name).toLowerCase() === raw.toLowerCase());
        if (!c) throw new Error(`"${raw}" is not a valid choice for "${o.name}" (choices: ${o.choices.map((ch) => ch.name).join(", ")}).`);
        value = c.value;
      }
      if (o.type === 4) value = Number(value);
      opts.push({ type: o.type, name: o.name, value });
    }
    const missing = schema.filter((o) => o.required && !opts.some((p) => p.name === o.name)).map((o) => o.name);
    if (missing.length && !relaxed) throw new Error(`/${cmd.name}${sub ? " " + sub : ""} also requires: ${missing.join(", ")}.`);
    return sub ? [{ type: 1, name: sub, options: opts }] : opts;
  }
  function buildInteraction(channelId, ref, cmd, sub, values, relaxed = false) {
    return {
      type: 2,
      application_id: ref.appId,
      guild_id: ref.guildId,
      channel_id: channelId,
      session_id: AuthenticationStore.getSessionId(),
      data: {
        version: cmd.version,
        id: cmd.id,
        name: cmd.name,
        type: cmd.type ?? 1,
        options: buildOptions(cmd, sub, values, relaxed),
        application_command: cmd,
        attachments: []
      },
      nonce: toSnowflake(Date.now()).toString(),
      analytics_location: "slash_ui"
    };
  }
  function buildComponentInteraction(channelId, ref, msg, customId) {
    return {
      type: 3,
      nonce: toSnowflake(Date.now()).toString(),
      guild_id: ref.guildId,
      channel_id: channelId,
      message_flags: msg.flags ?? 0,
      message_id: msg.id,
      application_id: msg.application_id ?? msg.author?.id ?? ref.appId,
      session_id: AuthenticationStore.getSessionId(),
      data: { component_type: 2, custom_id: customId }
    };
  }
  async function postInteraction(payload) {
    for (let i = 0; ; i++) {
      const form = new FormData();
      form.append("payload_json", JSON.stringify(payload));
      try {
        await RestAPI.post({ url: "/interactions", body: form });
        return;
      } catch (e) {
        if (e?.status === 429 && i < 2) {
          await sleep(Math.min(Number(e?.body?.retry_after ?? 3), 20) * 1e3 + 250);
          continue;
        }
        console.error("[AntiCheatHelper] interaction rejected", e, payload);
        throw new Error(`Discord rejected the command (HTTP ${e?.status ?? "?"}): ${errText(e)}`);
      }
    }
  }
  function embedsOf(msg) {
    return (msg?.embeds ?? []).map((e) => ({
      title: stripMd(String(e.rawTitle ?? e.title ?? "")),
      description: String(e.rawDescription ?? e.description ?? ""),
      fields: Object.fromEntries((e.fields ?? []).map((f) => [
        stripMd(String(f.rawName ?? f.name ?? "")).toLowerCase(),
        stripMd(String(f.rawValue ?? f.value ?? ""))
      ]))
    }));
  }
  var componentTexts = (c) => {
    if (!c || typeof c !== "object") return [];
    const out = [];
    for (const k of ["content", "label", "placeholder", "description"]) if (typeof c[k] === "string") out.push(c[k]);
    for (const k of ["components", "items"]) if (Array.isArray(c[k])) c[k].forEach((x) => out.push(...componentTexts(x)));
    if (c.accessory) out.push(...componentTexts(c.accessory));
    return out;
  };
  function fullText(msg) {
    const parts = [msg?.content ?? ""];
    for (const e of embedsOf(msg)) parts.push(e.title, e.description, ...Object.entries(e.fields).map(([k, v]) => `${k}: ${v}`));
    for (const c of msg?.components ?? []) parts.push(...componentTexts(c));
    return parts.filter(Boolean).map(stripMd).join("\n");
  }
  var interactionUser = (msg) => msg.interaction_metadata?.user?.id ?? msg.interactionMetadata?.user?.id ?? (Array.isArray(msg.interaction) ? msg.interaction[0]?.user?.id : msg.interaction?.user?.id);
  var observers = [];
  var addObserver = (f) => {
    observers.push(f);
    return () => {
      const i = observers.indexOf(f);
      if (i >= 0) observers.splice(i, 1);
    };
  };
  var observe = (msg) => {
    for (const f of observers) {
      try {
        f(msg);
      } catch {
      }
    }
  };
  var sinceOf = (o) => BigInt(o.since ?? o.nonce) - (500n << 22n);
  function waitForMessage(o, test) {
    return new Promise((resolve, reject) => {
      const since = sinceOf(o);
      let done = false;
      const finish = (fn) => {
        if (done) return;
        done = true;
        clearInterval(poll);
        clearTimeout(timer3);
        FluxDispatcher.unsubscribe("MESSAGE_CREATE", onMsg);
        FluxDispatcher.unsubscribe("MESSAGE_UPDATE", onMsg);
        FluxDispatcher.unsubscribe("INTERACTION_FAILURE", onFail);
        fn();
      };
      const check = (msg) => {
        if (!msg?.id || BigInt(msg.id) < since) return;
        observe(msg);
        if (done) return;
        const r = test(msg);
        if (!r) return;
        if ("ok" in r) finish(() => resolve(r.ok));
        else finish(() => reject(new BotError(r.err)));
      };
      const onMsg = (e) => {
        if ((e.channelId ?? e.message?.channel_id) !== o.channelId) return;
        check(e.message);
      };
      const onFail = (e) => {
        if (e.nonce === o.nonce) finish(() => reject(new NoResponse("Discord says the interaction failed (the bot did not respond).")));
      };
      const poll = setInterval(async () => {
        if (o.ctx.cancelled) return finish(() => reject(new Cancelled()));
        try {
          const { body } = await RestAPI.get({ url: `/channels/${o.channelId}/messages`, query: { limit: 25 } });
          for (const m of body) check(m);
        } catch {
        }
      }, 1200);
      const timer3 = setTimeout(() => finish(() => reject(new NoResponse(`No ${o.what} within ${Math.round(o.timeoutMs / 1e3)}s.`))), o.timeoutMs);
      FluxDispatcher.subscribe("MESSAGE_CREATE", onMsg);
      FluxDispatcher.subscribe("MESSAGE_UPDATE", onMsg);
      FluxDispatcher.subscribe("INTERACTION_FAILURE", onFail);
    });
  }
  async function peekMessage(o, test) {
    try {
      const since = sinceOf(o);
      const { body } = await RestAPI.get({ url: `/channels/${o.channelId}/messages`, query: { limit: 25 } });
      for (const m of body) {
        if (!m?.id || BigInt(m.id) < since) continue;
        observe(m);
        const r = test(m);
        if (r && "ok" in r) return r.ok;
      }
    } catch {
    }
    return void 0;
  }
  function replyTest(o) {
    return (msg) => {
      const iu = interactionUser(msg);
      if (iu && iu !== o.me) return;
      const embeds = embedsOf(msg);
      for (const e of embeds) {
        const k = (e.fields.user ?? e.fields.name ?? "").toLowerCase();
        if (e.title.toLowerCase() === o.title.toLowerCase() && k === o.key.toLowerCase()) return { ok: e };
      }
      if (iu === o.me && !(msg.flags & 128)) {
        const text = [msg.content, ...embeds.map((e) => `${e.title} ${e.description}`)].join(" ").trim();
        if (text && ERR_RE.test(text)) return { err: text.slice(0, 200) };
      }
    };
  }
  function findLookupById(cmd) {
    const idName = /^(user_?id|id|roblox_?id|userid|robloxid)$/i;
    const scan = (opts, sub) => {
      for (const o of opts ?? []) if ((o.type === 3 || o.type === 4) && idName.test(o.name)) return { sub, opt: o.name };
      return null;
    };
    const user = cmd.options?.find((o) => o.type === 1 && o.name === "user");
    const direct = scan(user?.options, "user");
    if (direct) return direct;
    for (const sc of cmd.options ?? []) if (sc.type === 1) {
      const r = scan(sc.options, sc.name);
      if (r) return r;
    }
    return scan(cmd.options, null);
  }
  function lookupTest(o) {
    return (msg) => {
      if (interactionUser(msg) !== o.me || msg.flags & 128) return;
      const text = fullText(msg);
      const st = text.match(/Status:\s*([^\n]+)/i);
      if (!st) return;
      const id = text.match(/\bID:\s*(\d+)/i)?.[1] ?? "";
      const handle = text.match(/\(@([A-Za-z0-9_]{3,40})\)/)?.[1] ?? "";
      const byName = !!o.username && norm(text).includes(norm(o.username));
      const byId = !!o.userId && id === o.userId;
      if (!byName && !byId) return;
      return { ok: { status: st[1].trim(), id, text, username: handle } };
    };
  }
  function parseAlertParts(desc, text) {
    const m = desc.match(/Player\s+[`*~]*([A-Za-z0-9_]{3,40})[`*~]*\s*\(@(\d{5,})\)/);
    const username = m?.[1] ?? desc.match(/`([A-Za-z0-9_]{3,40})`/)?.[1] ?? desc.match(/\*\*([A-Za-z0-9_]{3,40})\*\*/)?.[1] ?? "";
    const userId = m?.[2] ?? desc.match(/\(@(\d{5,})\)/)?.[1] ?? text.match(/roblox\.com\/users\/(\d+)/)?.[1] ?? "";
    return { username, userId };
  }
  function alertFromRaw(msg) {
    const e = embedsOf(msg).find((x) => kwMatch(x.title, settings.store.alertTitles));
    if (!e) return null;
    const p = parseAlertParts(e.description, e.description + " " + Object.values(e.fields).join(" "));
    return { ...p, title: e.title };
  }
  var NOT_BANNED_RE = /not (currently )?banned|isn'?t banned|no active ban|not banned/i;
  var isNotBannedError = (t) => NOT_BANNED_RE.test(t);
  function unbanTest(o) {
    return (msg) => {
      if (interactionUser(msg) !== o.me || msg.flags & 128) return;
      const text = fullText(msg);
      if (!text || !norm(text).includes(norm(o.username))) {
        if (text && ERR_RE.test(text)) return { err: text.slice(0, 200) };
        return;
      }
      if (NOT_BANNED_RE.test(text) || /failed|error|invalid|cannot/i.test(text)) return { err: text.slice(0, 200) };
      if (/unban/i.test(text)) return { ok: { text } };
    };
  }
  var findButton = (c, labelRe) => {
    if (!c || typeof c !== "object") return null;
    if (c.type === 2 && labelRe.test(String(c.label ?? "")) && c.custom_id) return c;
    for (const k of ["components", "items"]) if (Array.isArray(c[k])) for (const x of c[k]) {
      const r = findButton(x, labelRe);
      if (r) return r;
    }
    if (c.accessory) return findButton(c.accessory, labelRe);
    return null;
  };
  function deleteConfirmTest(o) {
    return (msg) => {
      if (interactionUser(msg) !== o.me || msg.flags & 128) return;
      for (const c of msg.components ?? []) {
        const yes = findButton(c, /^\s*yes\s*$/i);
        if (yes) return { ok: { id: msg.id, flags: msg.flags ?? 0, applicationId: msg.application_id ?? msg.author?.id ?? "", customId: yes.custom_id } };
      }
      const text = fullText(msg);
      if (text && ERR_RE.test(text)) return { err: text.slice(0, 200) };
    };
  }
  function deletedTest(o) {
    return (msg) => {
      for (const e of embedsOf(msg)) {
        if (/ticket record deleted/i.test(e.title) && (e.fields["ticket id"] ?? "").toLowerCase() === o.ticketId.toLowerCase()) return { ok: e };
      }
    };
  }
  function statsTest(o) {
    return (msg) => {
      if (interactionUser(msg) !== o.me) return;
      const r = parseStats(msg);
      if (r) return { ok: r };
    };
  }
  function parseStats(msg) {
    for (const e of embedsOf(msg)) {
      if (!/^ticket stats for/i.test(e.title)) continue;
      const raw = e.fields["total tickets"];
      const n = Number((raw ?? "").replace(/[^\d]/g, ""));
      if (!raw || !Number.isFinite(n)) continue;
      const ts = [...e.description.matchAll(/<t:(\d+)/g)].map((m) => Number(m[1]) * 1e3);
      return { total: n, periodEnd: ts.length > 1 ? ts[1] : null, msgId: msg.id };
    }
    return null;
  }
  var interactionUserOf = interactionUser;
  var snowflakeTime = (id) => {
    try {
      return Number((BigInt(id) >> 22n) + 1420070400000n);
    } catch {
      return NaN;
    }
  };
  var isPermanent = (duration) => /perm|forever|indefinite|infinite/i.test(duration);
  function isTemporary(f) {
    const d = f["duration"] ?? "", e = f["expires at"] ?? "";
    return !!d && !isPermanent(d) || !!e && !/never|n\/a|none|^-+$/i.test(e);
  }
  var esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  function unbanRegex(username) {
    const n = esc(username);
    return new RegExp(`(?:^|[^A-Za-z0-9_])${n}(?![A-Za-z0-9_])[\\s\\S]{0,12}?\\b(?:has been|was|got|is now|were)\\s+(?:[a-z-]+\\s+){0,3}?(?:un-?banned|pardoned)|\\bun-?banned\\s+(?:user\\s+)?${n}(?![A-Za-z0-9_])`, "i");
  }
  var selfSearch = 0;
  var isSelfSearch = () => selfSearch > 0;
  async function searchMessages(guildId, query, offset, ctx) {
    for (let i = 0; i < 6; i++) {
      checkCancel(ctx);
      let res;
      selfSearch++;
      try {
        res = await RestAPI.get({ url: `/guilds/${guildId}/messages/search`, query: { ...query, offset: String(offset) } });
      } catch (e) {
        throw new Error(`Search failed (HTTP ${e?.status ?? "?"}): ${errText(e)}`);
      } finally {
        selfSearch--;
      }
      if (res?.status === 202) {
        await sleep(Math.min(Number(res.body?.retry_after ?? 2), 10) * 1e3 + 300);
        continue;
      }
      return res.body;
    }
    throw new Error("Discord's message search is not ready yet. Try again in a moment.");
  }
  async function searchUnban(o) {
    const ch = ChannelStore.getChannel(o.logChannelId);
    if (!ch?.guild_id) throw new Error("Unban log channel not found (check the ID in the settings; you must be able to see that channel).");
    const re = unbanRegex(o.username);
    for (let page = 0; page < 4; page++) {
      const body = await searchMessages(ch.guild_id, { content: o.username, channel_id: o.logChannelId, min_id: o.afterId, sort_by: "timestamp", sort_order: "asc", include_nsfw: "true" }, page * 25, o.ctx);
      for (const group of body?.messages ?? []) {
        for (const m of group) {
          if (m.channel_id !== o.logChannelId || BigInt(m.id) <= BigInt(o.afterId)) continue;
          const text = fullText(m);
          if (re.test(text)) return { time: snowflakeTime(m.id), text: text.replace(/\s+/g, " ").slice(0, 200), messageId: m.id };
        }
      }
      if (!body?.messages?.length || (page + 1) * 25 >= (body.total_results ?? 0)) break;
    }
    return null;
  }
  async function runSelfTest(me) {
    const checks = [];
    const add = (status, text) => checks.push({ status, text });
    const s = settings.store;
    const alerts = ChannelStore.getChannel(String(s.alertsChannelId).trim());
    add(alerts ? "ok" : "fail", alerts ? `Alerts channel: #${alerts.name}` : "Alerts channel not found (check the ID)");
    const cmdCh = ChannelStore.getChannel(String(s.commandChannelId).trim());
    add(cmdCh ? "ok" : "fail", cmdCh ? `Command channel: #${cmdCh.name}` : "Command channel not found (check the ID)");
    add("ok", `You (default reporter): ${me}`);
    add(AuthenticationStore.getSessionId() ? "ok" : "fail", "Gateway session id " + (AuthenticationStore.getSessionId() ? "available" : "missing"));
    if (!cmdCh) return checks;
    const show = (cmd, sub, expected) => {
      const sc = cmd.options?.find((o) => o.type === 1 && o.name === sub);
      if (!sc) {
        add("fail", `/${cmd.name} ${sub}: subcommand not found`);
        return;
      }
      const names = (sc.options ?? []).map((o) => `${o.name}${o.required ? "*" : ""}(${o.type}${o.choices?.length ? ", choices: " + o.choices.map((c) => c.name).join("/") : ""})`);
      const missing = expected.filter((e) => !(sc.options ?? []).some((o) => o.name.toLowerCase() === e));
      add(missing.length ? "fail" : "ok", `/${cmd.name} ${sub}: ${names.join(", ")}${missing.length ? `  -> MISSING: ${missing.join(", ")}` : ""}`);
    };
    try {
      const r = await resolveBot(cmdCh.id);
      add("ok", `Bot application: ${r.appName} (${r.appId})`);
      show(r.remote, "status", ["username"]);
      show(r.remote, "ban", ["username", "reason"]);
      show(r.remote, "unban", ["username", "reason"]);
      show(r.ticket, "delete", ["ticket_id"]);
      add(r.stats ? "ok" : "warn", r.stats ? "/view_ticketstats found (ticket counter sync)" : "/view_ticketstats not found: the ticket counter can't sync");
      show(r.ticket, "record", ["name", "punishment", "reason", "evidence", "reporter"]);
      try {
        buildInteraction(cmdCh.id, r, r.ticket, "record", { name: "Test_User", punishment: s.punishment, reason: "Test", evidence: "https://discord.com", reporter: me });
        add("ok", "A /ticket record request builds correctly with your settings");
      } catch (e) {
        add("fail", e.message);
      }
    } catch (e) {
      add("fail", e.message);
    }
    try {
      const l = await resolveLookup(cmdCh.id);
      show(l.roblox, "user", ["username"]);
      const dump = (l.roblox.options ?? []).map((o) => o.type === 1 ? `${o.name}(${(o.options ?? []).map((x) => x.name + (x.required ? "*" : "")).join(", ")})` : `${o.name}${o.required ? "*" : ""}`).join("; ");
      add("ok", `${l.appName} /roblox has: ${dump || "no options"}`);
      const byId = findLookupById(l.roblox);
      add(byId ? "ok" : "warn", byId ? `Roblox ID lookup found: /roblox ${byId.sub ?? ""} ${byId.opt}:` : "No /roblox option takes a Roblox ID: alerts without a readable username cannot be resolved (tell me the right command)");
      add("ok", `Lookup bot: ${l.appName} (${l.appId}) for the terminated-account check`);
    } catch (e) {
      add("warn", "Terminated-account check unavailable: " + e.message);
    }
    if (s.unbanCheckEnabled) {
      const lid = String(s.unbanLogChannelId).trim();
      const lch = lid ? ChannelStore.getChannel(lid) : null;
      if (!lch) {
        add("warn", `Unban log channel ${lid ? "not found" : "not set"}: alerts older than ${s.unbanCheckMinAgeDays} days will be blocked until it is set`);
      } else {
        try {
          await searchUnban({ logChannelId: lid, username: "pbanhelper_selftest", afterId: toSnowflake(Date.now() - 864e5).toString(), ctx: { cancelled: false } });
          add("ok", `Unban log: #${lch.name}, message search works`);
        } catch (e) {
          add("fail", "Unban log: " + e.message);
        }
      }
    }
    return checks;
  }

  // modules/pbanhelper/toast.ts
  var toast_exports = {};
  __export(toast_exports, {
    beep: () => beep,
    mute: () => mute,
    progress: () => progress,
    toast: () => toast,
    unmute: () => unmute
  });
  function ownToast(text, level, duration) {
    let box = document.getElementById("vc-pban-toasts");
    if (!box) {
      box = document.createElement("div");
      box.id = "vc-pban-toasts";
      document.body.appendChild(box);
    }
    const el2 = document.createElement("div");
    el2.className = `vc-pban-toast vc-pban-toast-${level}`;
    const span = document.createElement("span");
    span.textContent = text;
    const btn = document.createElement("button");
    btn.className = "vc-pban-toast-mute";
    btn.textContent = "\u{1F515}";
    btn.title = `Hide notifications for ${settings.store.muteSeconds} seconds`;
    btn.onclick = () => mute();
    el2.append(span, btn);
    box.appendChild(el2);
    setTimeout(() => el2.classList.add("vc-pban-toast-out"), duration);
    setTimeout(() => el2.remove(), duration + 400);
  }
  function mute(seconds = settings.store.muteSeconds) {
    setMuted(Date.now() + Math.max(1, seconds) * 1e3);
    document.getElementById("vc-pban-toasts")?.replaceChildren();
  }
  function unmute() {
    setMuted(0);
  }
  function toast(text, level = "info", force = false) {
    console.log("[AntiCheatHelper]", text);
    if (isMuted() && !force && level !== "error" && level !== "warn") return;
    try {
      ownToast(text, level, level === "error" ? 9e3 : level === "warn" ? 14e3 : 6e3);
    } catch {
    }
  }
  function progress(text) {
    console.log("[AntiCheatHelper]", text);
    if (settings.store.showProgress && !isMuted()) {
      try {
        ownToast(text, "info", 3e3);
      } catch {
      }
    }
  }
  function beep(kind, force = false) {
    if (isMuted() && !force) return;
    try {
      const ctx = new AudioContext();
      const notes = kind === "ok" ? [660, 880] : kind === "error" ? [330, 220] : kind === "wave" ? [523, 659, 784, 1047] : [880, 660, 880];
      notes.forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.connect(g);
        g.connect(ctx.destination);
        o.frequency.value = f;
        const t = ctx.currentTime + i * 0.18;
        g.gain.setValueAtTime(0.12, t);
        g.gain.exponentialRampToValueAtTime(1e-3, t + 0.16);
        o.start(t);
        o.stop(t + 0.17);
      });
      setTimeout(() => ctx.close(), 1500);
    } catch {
    }
  }

  // modules/pbanhelper/jobs.tsx
  var queue = [];
  var verifyQueue = [];
  var resolvers = /* @__PURE__ */ new Map();
  var running = false;
  var verifying = false;
  var paused = false;
  var consecutiveFailures = 0;
  var active = /* @__PURE__ */ new Set();
  var lastStatusDoneAt = 0;
  var statusInFlight = 0;
  var stepReadyAt = 0;
  var isActive = () => running || verifying || queue.length > 0 || verifyQueue.length > 0;
  var queueLength = () => queue.length + (running ? 1 : 0) + verifyQueue.length + (verifying ? 1 : 0);
  var isPaused = () => paused;
  function setPaused(v) {
    paused = v;
    consecutiveFailures = 0;
    queue.forEach((j, i) => setStatus(j.jobId, v ? "Paused (press \u25B6 to resume)" : `Queued (position ${i + 1})`));
    emit();
  }
  function confirmDialog(title, lines, confirmText = "Send") {
    return new Promise((resolve) => {
      const t = setTimeout(() => resolve(false), 5 * 6e4);
      const done = (v) => {
        clearTimeout(t);
        resolve(v);
      };
      Alerts.show({
        title,
        body: /* @__PURE__ */ __h("div", { style: { whiteSpace: "pre-wrap", fontFamily: "monospace", userSelect: "text" } }, lines.join("\n")),
        confirmText,
        cancelText: "Cancel",
        onConfirm: () => done(true),
        onCancel: () => done(false),
        onCloseCallback: () => done(false)
      });
    });
  }
  function enqueue(job) {
    const done = new Promise((res) => resolvers.set(job.jobId, res));
    queue.push(job);
    inflight.set(job.jobId, { messageId: job.messageId, key: job.key });
    const pos = queue.length + (running ? 1 : 0);
    setStatus(job.jobId, paused ? "Paused (press \u25B6 to resume)" : running ? `Queued (position ${pos})` : "Starting\u2026");
    void pump();
    return { pos, done };
  }
  function stopAll() {
    for (const j of [...queue.splice(0), ...verifyQueue.splice(0)]) {
      settle(j, { kind: "cancelled" });
      finishJob(j, false);
    }
    active.forEach((c) => {
      c.cancelled = true;
    });
    paused = false;
    consecutiveFailures = 0;
    emit();
  }
  function settle(job, o) {
    const r = resolvers.get(job.jobId);
    if (r) {
      resolvers.delete(job.jobId);
      r(o);
    }
  }
  function finishJob(job, success) {
    inflight.delete(job.jobId);
    jobStatus.delete(job.jobId);
    if (success) {
      cooldownUntil.set(job.key, Date.now() + 3e3);
      setTimeout(emit, 3100);
    }
    emit();
  }
  function noteResult(o) {
    const limit = Number(settings.store.pauseAfterFailures) || 0;
    if (o.kind === "failed") {
      consecutiveFailures++;
      if (limit > 0 && consecutiveFailures >= limit) {
        toast(`Queue paused after ${consecutiveFailures} failures in a row (last: ${o.note ?? "unknown"}). Press \u25B6 to continue or Esc to clear it.`, "warn");
        beep("alert", true);
        setPaused(true);
      }
    } else if (o.kind !== "cancelled" && o.kind !== "verifying") consecutiveFailures = 0;
  }
  async function pump() {
    if (running) return;
    running = true;
    try {
      while (queue.length) {
        while (paused && queue.length) await sleep(300);
        if (!queue.length) break;
        const job = queue.shift();
        setStatus(job.jobId, "Running\u2026");
        const ctx = { cancelled: false };
        active.add(ctx);
        let outcome;
        try {
          outcome = job.kind === "unban" ? await runUnbanJob(job, ctx) : await runJob(job, ctx);
        } catch (e) {
          outcome = { kind: "failed", note: String(e?.message ?? e) };
        } finally {
          active.delete(ctx);
        }
        settle(job, outcome);
        if (outcome.kind !== "verifying") finishJob(job, outcome.kind === "banned" || outcome.kind === "already");
        noteResult(outcome);
        if (!paused) queue.forEach((j, i) => setStatus(j.jobId, `Queued (position ${i + 1})`));
      }
    } finally {
      running = false;
    }
  }
  async function gateStatus(job, ctx) {
    for (; ; ) {
      checkCancel(ctx);
      const wait = statusInFlight > 0 ? 200 : lastStatusDoneAt + Math.max(0, Number(settings.store.statusGapMs) || 0) - Date.now();
      if (wait <= 0) break;
      setStatus(job.jobId, `Waiting ${Math.ceil(wait / 1e3)}s (rate-limit gap)`);
      await sleep(Math.min(wait, 500));
    }
    setStatus(job.jobId, "Running\u2026");
  }
  async function gateStep(job, ctx) {
    for (; ; ) {
      checkCancel(ctx);
      const wait = Math.min(stepReadyAt - Date.now(), Math.max(0, Number(settings.store.stepDelayMs) || 0));
      if (wait <= 0) break;
      setStatus(job.jobId, `Waiting ${Math.ceil(wait / 1e3)}s (step delay)`);
      await sleep(Math.min(wait, 250));
    }
    setStatus(job.jobId, "Running…");
  }
  async function sendAndWait(job, ctx, env, ref, cmd, sub, values, test, o) {
    const errTries = o.botErrorTries ?? o.tries;
    const maxAttempts = Math.max(o.tries, errTries);
    let firstNonce;
    let afterBotError = false;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      checkCancel(ctx);
      if (attempt > 1 && firstNonce && !afterBotError) {
        const late = await peekMessage({ channelId: env.channelId, nonce: firstNonce, timeoutMs: 0, what: o.what, ctx }, test);
        if (late !== void 0) return late;
        setStatus(job.jobId, `No reply, retrying (${attempt}/${o.tries})\u2026`);
      }
      if (o.stepDelay !== false) await gateStep(job, ctx);
      if (o.gateStatus) {
        await gateStatus(job, ctx);
        statusInFlight++;
      }
      try {
        const payload = buildInteraction(env.channelId, ref, cmd, sub, values, o.relaxed);
        firstNonce ??= payload.nonce;
        o.onSend?.();
        await postInteraction(payload);
        try {
          return await waitForMessage({ channelId: env.channelId, nonce: payload.nonce, since: afterBotError ? payload.nonce : firstNonce, ctx, timeoutMs: o.timeoutMs, what: o.what }, test);
        } catch (e) {
          if (e instanceof BotError) {
            if (attempt >= errTries || o.noRetry && o.noRetry.test(e.text)) throw e;
            afterBotError = true;
            setStatus(job.jobId, `Bot error, retrying (${attempt + 1}/${errTries}): ${e.text.slice(0, 60)}`);
            progress(`Bot error (${e.text.slice(0, 80)}), retrying\u2026`);
            await sleep(1500);
            continue;
          }
          if (!(e instanceof NoResponse)) throw e;
          afterBotError = false;
          if (o.soft) return null;
          if (attempt >= o.tries) throw new Error(`The bot did not respond after ${o.tries} ${o.tries === 1 ? "try" : "tries"} (${o.what}).`);
        }
      } finally {
        if (o.gateStatus) {
          statusInFlight--;
          lastStatusDoneAt = Date.now();
        }
        if (o.stepDelay !== false) stepReadyAt = Date.now() + Math.max(0, Number(settings.store.stepDelayMs) || 0);
      }
    }
    return null;
  }
  function checkId(reply, job, where, afterBan) {
    const rid = (reply.fields["user id"] ?? "").replace(/\D/g, "");
    if (!job.userId) return;
    if (!rid) {
      if (settings.store.strictId && !afterBan) throw new Error(`The ${where} has no User ID to cross-check. Stopped before anything irreversible.`);
      return;
    }
    if (rid !== job.userId) {
      throw new Error(`ID MISMATCH at ${where}: the alert says ${job.userId} but the bot says ${rid}.` + (afterBan ? " THE BAN ALREADY WENT THROUGH. Check it manually!" : " Nothing was banned."));
    }
  }
  async function step(job, ctx, env, ref, cmdName, sub, values, title, o) {
    const s = settings.store;
    checkCancel(ctx);
    const cmd = cmdName === "remote" ? ref.remote : ref.ticket;
    const line = `/${cmdName} ${sub}  ` + Object.entries(values).map(([k, v]) => `${k}: ${v}${k === "reporter" && v === env.me ? " (you)" : ""}`).join("   ");
    if (o.ask && !await confirmDialog("Send this command?", [line, ...o.extra ?? [], "", `Evidence message: ${job.evidence}`])) throw new Cancelled();
    progress(`Sending ${line}`);
    const key = values.username ?? values.name;
    return sendAndWait(job, ctx, env, ref, cmd, sub, values, replyTest({ title, key, me: env.me }), {
      tries: o.soft ? 1 : Math.max(1, Number(s.maxTries) || 1),
      botErrorTries: Math.max(1, Number(s.maxTries) || 1),
      noRetry: o.noRetry,
      timeoutMs: (o.soft ? 7 : Number(s.replyTimeoutSec) || 20) * 1e3,
      what: `"${title}" reply for ${key}`,
      gateStatus: cmdName === "remote" && sub === "status",
      onSend: o.onSend,
      soft: o.soft
    });
  }
  var envFor = () => {
    const me = UserStore.getCurrentUser().id;
    return { channelId: String(settings.store.commandChannelId).trim(), me, reporter: String(settings.store.reporterId).trim() || me };
  };
  async function lookupRoblox(job, ctx, env, by) {
    const s = settings.store;
    const ref = await resolveLookup(env.channelId);
    let sub = "user";
    let values;
    let relaxed = false;
    if (by.username) values = { username: by.username };
    else {
      const f = findLookupById(ref.roblox);
      if (!f) {
        const have = (ref.roblox.options ?? []).map((o) => o.type === 1 ? `${o.name}(${(o.options ?? []).map((x) => x.name).join(", ")})` : o.name).join("; ");
        throw new Error(`${ref.appName}'s /roblox command has no option that takes a Roblox ID (it has: ${have || "nothing"}), so the username can't be looked up.`);
      }
      sub = f.sub;
      values = { [f.opt]: by.userId };
      relaxed = true;
    }
    const found = await sendAndWait(job, ctx, env, ref, ref.roblox, sub, values, lookupTest({ username: by.username, userId: by.userId, me: env.me }), {
      tries: Math.max(1, Number(s.maxTries) || 1),
      timeoutMs: (Number(s.lookupTimeoutSec) || 35) * 1e3,
      what: "lookup reply",
      relaxed,
      stepDelay: false
    });
    if (!found) throw new Error("The lookup returned nothing.");
    return found;
  }
  async function runJob(job, ctx) {
    const s = settings.store;
    let result = "error", ticketId = "", note = "", ok = false, handoff = false, banDone = false;
    let sound = "";
    const loud = !job.wave;
    const env = envFor();
    let who = job.userId ? `${job.username || "?"} (${job.userId})` : job.username;
    const mk = (cmd, sub, v) => `/${cmd} ${sub}  ` + Object.entries(v).map(([k, x]) => `${k}: ${x}`).join("   ");
    try {
      if (!validName(job.username) && !job.userId) throw new Error("This alert has no readable username and no Roblox ID. Aborting.");
      if (s.strictId && !job.userId) throw new Error("No Roblox ID came with this alert. Aborting.");
      if (!env.channelId) throw new Error("Set the command channel ID in the settings.");
      if (!validName(job.username)) {
        setStatus(job.jobId, "Looking up the username\u2026");
        const r = await lookupRoblox(job, ctx, env, { userId: job.userId });
        if (r.id && r.id !== job.userId) throw new Error(`The lookup returned ID ${r.id} but the alert says ${job.userId}. Aborting.`);
        if (/terminat|disabl/i.test(r.status)) {
          if (validName(r.username)) job.username = r.username;
          who = `${job.username || "?"} (${job.userId})`;
          await markTerminated(job.key, { time: Date.now(), username: job.username, userId: job.userId, status: r.status });
          result = "terminated";
          ok = true;
          note = `Roblox account is ${r.status}`;
          if (loud) toast(`${who} is ${r.status} on Roblox, so it can't be banned. Marked on all its alerts.`, "info");
          return { kind: "terminated", note };
        }
        if (!validName(r.username)) throw new Error(`The lookup did not return a usable username (got "${r.username}").`);
        job.username = r.username;
        who = `${job.username} (${job.userId})`;
      }
      progress(`PBan for ${who}${s.dryRun ? " [DRY RUN]" : ""}`);
      const ref = await resolveBot(env.channelId);
      if (s.dryRun) {
        const planned = [
          ["remote", "status", { username: job.username }],
          ["remote", "ban", { username: job.username, reason: job.reason }],
          ["ticket", "record", { name: job.username, punishment: s.punishment, reason: job.reason, evidence: job.evidence, reporter: env.reporter }]
        ];
        const lines = [];
        for (const [c, sub, v] of planned) {
          console.log("[AntiCheatHelper] dry-run payload", buildInteraction(env.channelId, ref, c === "remote" ? ref.remote : ref.ticket, sub, v));
          lines.push(mk(c, sub, v));
        }
        await confirmDialog("Dry run: nothing was sent", [...lines, "", "Full payloads are in the console."], "OK");
        result = "dry run";
        ok = true;
        return { kind: "dry" };
      }
      const askEvery = s.confirmMode === "every" && !job.wave;
      let st;
      try {
        st = await step(job, ctx, env, ref, "remote", "status", { username: job.username }, "User Status", { ask: askEvery });
      } catch (e) {
        if (e instanceof BotError && /failed to get remote status/i.test(e.text)) {
          handoff = true;
          verifyQueue.push(job);
          setStatus(job.jobId, "Status failed, verifying account\u2026");
          void pumpVerify();
          return { kind: "verifying" };
        }
        throw e;
      }
      if (!st) throw new Error("No status reply.");
      checkId(st, job, "status reply", false);
      const a = (st.fields["active ban"] ?? "").toLowerCase();
      if (a !== "true" && a !== "false") throw new Error(`Could not read "Active ban" (got "${a}"). Stopping.`);
      const active_ = a === "true";
      const dur = st.fields["duration"] ?? "";
      const expires = st.fields["expires at"] ?? "";
      const override = active_ && isTemporary(st.fields) && !!s.overrideTempBans;
      progress(`${who}: ${active_ ? override ? `TEMPORARY BAN (${dur || "unknown length"}), will be overridden` : "ACTIVE BAN" : "no active ban"}`);
      if (active_ && !override) {
        result = "already banned";
        ok = true;
        await markHandled(job.messageId, { status: "already", ticketId: "", username: job.username, userId: job.userId, key: job.key, time: Date.now(), reason: job.reason });
        if (loud) toast(`Already banned: ${who}`, "ok");
        return { kind: "already" };
      }
      const ageDays = (Date.now() - snowflakeTime(job.messageId)) / 864e5;
      if (s.unbanCheckEnabled && !job.force && ageDays >= Number(s.unbanCheckMinAgeDays)) {
        setStatus(job.jobId, "Checking the unban log\u2026");
        const logId = String(s.unbanLogChannelId).trim();
        if (!logId) throw new Error(`This alert is ${Math.floor(ageDays)} days old, so the unban log has to be checked first, but no unban log channel is set. Set it in the settings (or turn the unban check off). Nothing was banned.`);
        let hit;
        try {
          hit = await searchUnban({ logChannelId: logId, username: job.username, afterId: job.messageId, ctx });
        } catch (e) {
          if (e instanceof Cancelled) throw e;
          throw new Error(`Could not check the unban log (${e.message}). Nothing was banned.`);
        }
        if (hit) {
          await markUnbanned(job.messageId, { time: hit.time, text: hit.text, username: job.username, checked: Date.now() });
          result = "skipped: unbanned after the alert";
          note = hit.text;
          sound = "alert";
          toast(`${who} was UNBANNED on ${new Date(hit.time).toLocaleDateString()}, after this alert. NOT banned. (${hit.text})`, "warn");
          return { kind: "unbanned-skip", note: hit.text };
        }
      }
      const maxTries = Math.max(1, Number(s.maxTries) || 1);
      let banned = false;
      for (let attempt = 1; attempt <= maxTries && !banned; attempt++) {
        const b = await step(job, ctx, env, ref, "remote", "ban", { username: job.username, reason: job.reason }, "User Banned", {
          ask: attempt === 1 && s.confirmMode !== "none" && !job.wave,
          soft: true,
          extra: override ? [`\u26A0 ${who} already has a TEMPORARY ban (${dur || "unknown length"}${expires ? `, expires ${expires}` : ""}). This permanent ban overrides it.`] : void 0
        });
        if (b) {
          checkId(b, job, "ban reply", true);
          const rr = b.fields["reason"] ?? "", d2 = b.fields["duration"] ?? "";
          if (norm(rr) !== norm(job.reason)) throw new Error(`The ban went through, but its reason reads "${rr}" (expected "${job.reason}"). Ticket NOT logged. Check manually.`);
          if (!/perm/i.test(d2)) throw new Error(`The ban went through, but its duration reads "${d2}" (expected Permanent). Ticket NOT logged. Check manually.`);
          banned = true;
        } else {
          progress("Ban reply not visible; verifying with a status check\u2026");
          for (let i = 0; i < 3 && !banned; i++) {
            await sleep(1500);
            const r = await step(job, ctx, env, ref, "remote", "status", { username: job.username }, "User Status", { ask: false });
            if (r) {
              checkId(r, job, "verification status", true);
              banned = (r.fields["active ban"] ?? "").toLowerCase() === "true" && !isTemporary(r.fields);
            }
          }
          if (!banned && attempt < maxTries) setStatus(job.jobId, `Ban not confirmed, retrying (${attempt + 1}/${maxTries})\u2026`);
        }
      }
      if (!banned) throw new Error(`The ban could not be confirmed after ${maxTries} ${maxTries === 1 ? "try" : "tries"}. Check manually.`);
      banDone = true;
      await markHandled(job.messageId, { status: "banned", ticketId: "", username: job.username, userId: job.userId, key: job.key, time: Date.now(), reason: job.reason });
      result = "banned";
      const t = await step(job, ctx, env, ref, "ticket", "record", { name: job.username, punishment: s.punishment, reason: job.reason, evidence: job.evidence, reporter: env.reporter }, "Ticket record", { ask: askEvery });
      if (!t) throw new Error("No ticket reply.");
      ticketId = t.fields["ticket id"] ?? "";
      checkId(t, job, "ticket reply", true);
      const pun = t.fields["punishment"] ?? "";
      if (pun && !norm(pun).includes(norm(s.punishment))) toast(`Ticket punishment reads "${pun}" (expected ${s.punishment}).`, "error");
      await markHandled(job.messageId, { status: "banned", ticketId, username: job.username, userId: job.userId, key: job.key, time: Date.now(), reason: job.reason });
      result = "banned + logged";
      if (override) note = `Overrode a temporary ban (${dur || "unknown length"})`;
      ok = true;
      if (loud) toast(`Banned ${who}${override ? ` (overrode a ${dur || "temporary"} ban)` : ""}`, "ok");
      return { kind: "banned", banned: true, ticketId, note };
    } catch (e) {
      const cancelled = e instanceof Cancelled;
      const wasBanned = result === "banned";
      result = cancelled ? "cancelled" : "error";
      note = cancelled ? "" : e.message;
      if (!cancelled || loud) toast(cancelled ? wasBanned ? `${who} WAS banned, but the ticket was cancelled.` : "Cancelled." : (wasBanned ? `${who} WAS banned, but: ` : "Error: ") + e.message, cancelled ? "info" : "error");
      return { kind: cancelled ? "cancelled" : "failed", banned: banDone, ticketId, note };
    } finally {
      if (!handoff) {
        try {
          await addHistory({ time: Date.now(), username: job.username, userId: job.userId, action: "pban", result, ticketId, reason: job.reason, evidence: job.evidence, note });
        } catch {
        }
        if (loud) {
          if (s.soundOnFinish || sound === "alert") beep(sound || (ok ? "ok" : "error"));
          if (s.desktopNotify && (!isMuted() || sound === "alert")) showNotification({ title: sound === "alert" ? `NOT banned (unbanned earlier): ${job.username}` : `PBan ${ok ? "done" : "failed"}: ${job.username}`, body: note || result });
        }
      }
    }
  }
  async function pumpVerify() {
    if (verifying) return;
    verifying = true;
    try {
      while (verifyQueue.length) await verifyTerminated(verifyQueue.shift());
    } finally {
      verifying = false;
      emit();
    }
  }
  async function verifyTerminated(job) {
    const s = settings.store;
    const ctx = { cancelled: false };
    active.add(ctx);
    const who = job.userId ? `${job.username} (${job.userId})` : job.username;
    let result = "error", note = "";
    let late = { kind: "failed" };
    try {
      setStatus(job.jobId, "Verifying account (can take up to 30s)\u2026");
      const env = envFor();
      const found = await lookupRoblox(job, ctx, env, { username: job.username, userId: job.userId });
      if (found.id && job.userId && found.id !== job.userId) throw new Error(`The lookup returned ID ${found.id} but the alert says ${job.userId}. Nothing was marked.`);
      if (/terminat|disabl/i.test(found.status)) {
        await markTerminated(job.key, { time: Date.now(), username: job.username, userId: job.userId, status: found.status });
        result = "terminated";
        late = { kind: "terminated", note: found.status };
        if (!job.wave) toast(`${who} is ${found.status} on Roblox, so it can't be banned. Marked on all its alerts.`, "info");
      } else {
        note = `The bot's status check failed, but the lookup says the account is "${found.status}". The bot may be down; try again later.`;
        late = { kind: "failed", note };
        toast(note, "error");
      }
    } catch (e) {
      const cancelled = e instanceof Cancelled;
      result = cancelled ? "cancelled" : "error";
      note = cancelled ? "" : "Status check failed and the account could not be verified: " + e.message;
      late = { kind: cancelled ? "cancelled" : "failed", note };
      if (!cancelled) toast(note, "error");
    } finally {
      active.delete(ctx);
      try {
        await addHistory({ time: Date.now(), username: job.username, userId: job.userId, action: "pban", result, ticketId: "", reason: job.reason, evidence: job.evidence, note });
      } catch {
      }
      if (s.soundOnFinish && !job.wave) beep(result === "terminated" ? "ok" : "error");
      try {
        job.onLate?.(late);
      } catch {
      }
      finishJob(job, false);
    }
  }
  async function deleteTicket(job, ctx, env, ref, ticketId) {
    const s = settings.store;
    const tries = Math.max(1, Number(s.maxTries) || 1);
    setStatus(job.jobId, `Deleting ticket ${ticketId}\u2026`);
    progress(`/ticket delete ticket_id: ${ticketId}`);
    let prompt;
    try {
      prompt = await sendAndWait(job, ctx, env, ref, ref.ticket, "delete", { ticket_id: ticketId }, deleteConfirmTest({ me: env.me }), {
        tries,
        timeoutMs: (Number(s.replyTimeoutSec) || 20) * 1e3,
        what: "delete confirmation",
        noRetry: /not found|no ticket|doesn'?t exist|invalid/i
      });
    } catch (e) {
      if (e instanceof BotError && /not found|no ticket|doesn'?t exist|invalid/i.test(e.text)) return "already gone";
      throw e;
    }
    if (!prompt) throw new Error("No delete confirmation from the bot.");
    for (let attempt = 1; attempt <= tries; attempt++) {
      checkCancel(ctx);
      const click = buildComponentInteraction(env.channelId, ref, { id: prompt.id, flags: prompt.flags, application_id: prompt.applicationId || void 0 }, prompt.customId);
      await postInteraction(click);
      try {
        await waitForMessage({ channelId: env.channelId, nonce: click.nonce, ctx, timeoutMs: (Number(s.replyTimeoutSec) || 20) * 1e3, what: "ticket deleted reply" }, deletedTest({ ticketId }));
        return "deleted";
      } catch (e) {
        if (!(e instanceof NoResponse)) throw e;
        if (attempt === tries) throw new Error(`The bot did not confirm the deletion after ${tries} ${tries === 1 ? "try" : "tries"}. Press Yes on its message manually.`);
      }
    }
    return "deleted";
  }
  async function runUnbanJob(job, ctx) {
    const s = settings.store;
    const env = envFor();
    const who = job.userId ? `${job.username} (${job.userId})` : job.username;
    let result = "error", note = "";
    let unbanned2 = false;
    try {
      if (!validName(job.username)) throw new Error(`Username "${job.username}" looks wrong. Aborting.`);
      if (!env.channelId) throw new Error("Set the command channel ID in the settings.");
      const ref = await resolveBot(env.channelId);
      const reason = String(s.unbanReason || "False ban");
      setStatus(job.jobId, "Unbanning\u2026");
      progress(`/remote unban username: ${job.username} reason: ${reason}`);
      let r = null;
      try {
        r = await sendAndWait(job, ctx, env, ref, ref.remote, "unban", { username: job.username, reason }, unbanTest({ username: job.username, me: env.me }), {
          tries: 1,
          botErrorTries: Math.max(1, Number(s.maxTries) || 1),
          noRetry: /not (currently )?banned|isn'?t banned|no active ban|not banned/i,
          timeoutMs: 7e3,
          what: "unban reply",
          soft: true
        });
      } catch (e) {
        if (e instanceof BotError && isNotBannedError(e.text)) {
          r = { text: e.text };
          note = "Was not banned any more. ";
        } else throw e;
      }
      if (!r) {
        for (let i = 0; i < 3 && !unbanned2; i++) {
          await sleep(1500);
          const st = await step(job, ctx, env, ref, "remote", "status", { username: job.username }, "User Status", { ask: false });
          if (st) {
            checkId(st, job, "verification status", false);
            unbanned2 = (st.fields["active ban"] ?? "").toLowerCase() === "false";
          }
        }
        if (!unbanned2) throw new Error("The unban could not be confirmed. Check manually.");
      }
      unbanned2 = true;
      if (job.ticketId) {
        try {
          const how = await deleteTicket(job, ctx, env, ref, job.ticketId);
          note += `Ticket ${job.ticketId} ${how}.`;
        } catch (e) {
          if (e instanceof Cancelled) throw e;
          note += `${job.username} is unbanned, but ticket ${job.ticketId} was NOT deleted: ${e.message}`;
          toast(note, "warn");
        }
      }
      await resetHandled(job.messageId);
      result = "unbanned";
      if (!job.wave) toast(`Unbanned ${who}${job.ticketId ? ` and removed ${job.ticketId}` : ""}.`, "ok");
      return { kind: "unbanned", ticketId: job.ticketId, note };
    } catch (e) {
      const cancelled = e instanceof Cancelled;
      result = cancelled ? "cancelled" : "error";
      note = cancelled ? "" : (unbanned2 ? `${job.username} IS unbanned, but: ` : "") + e.message;
      if (!cancelled) toast((unbanned2 ? "" : "Unban failed: ") + note, "error");
      return { kind: cancelled ? "cancelled" : "failed", note };
    } finally {
      try {
        await addHistory({ time: Date.now(), username: job.username, userId: job.userId, action: "unban", result, ticketId: job.ticketId ?? "", reason: String(s.unbanReason), evidence: job.evidence, note });
      } catch {
      }
    }
  }

  // modules/pbanhelper/panels.tsx
  var colors = { ok: "#23a559", warn: "#f0b232", fail: "#f23f42" };
  var icons = { ok: "\u2713", warn: "\u26A0", fail: "\u2717" };
  function Field({ def }) {
    useStoreVersion();
    const v = settings.store[def.key];
    return /* @__PURE__ */ __h("div", { className: "vc-pban-field" }, def.type === "bool" ? /* @__PURE__ */ __h("label", { className: "vc-pban-check" }, /* @__PURE__ */ __h("input", { type: "checkbox", checked: !!v, onChange: (e) => saveSetting(def.key, e.currentTarget.checked) }), /* @__PURE__ */ __h("span", null, def.label)) : /* @__PURE__ */ __h(__Frag, null, /* @__PURE__ */ __h("div", { className: "vc-pban-label" }, def.label), def.type === "select" ? /* @__PURE__ */ __h("select", { className: "vc-pban-input", value: String(v), onChange: (e) => saveSetting(def.key, e.currentTarget.value) }, def.options.map((o) => /* @__PURE__ */ __h("option", { key: o.value, value: o.value }, o.label))) : /* @__PURE__ */ __h(
      "input",
      {
        className: "vc-pban-input",
        type: def.type === "number" ? "number" : "text",
        defaultValue: String(v),
        onBlur: (e) => saveSetting(def.key, e.currentTarget.value)
      }
    )), def.desc && /* @__PURE__ */ __h("div", { className: "vc-pban-desc" }, def.desc));
  }
  function SelfTest() {
    const [checks, setChecks] = useState(null);
    const [busy, setBusy] = useState(false);
    return /* @__PURE__ */ __h("div", { className: "vc-pban-section" }, /* @__PURE__ */ __h("div", { className: "vc-pban-group" }, "Self-test"), /* @__PURE__ */ __h("button", { className: "vc-pban-btn vc-pban-btn-primary", disabled: busy, onClick: async () => {
      setBusy(true);
      try {
        setChecks(await runSelfTest(UserStore.getCurrentUser().id));
      } finally {
        setBusy(false);
      }
    } }, "Run self-test (sends nothing)"), checks?.map((c, i) => /* @__PURE__ */ __h("div", { key: i, style: { color: colors[c.status], marginTop: 4, fontFamily: "monospace", fontSize: 12 } }, icons[c.status], " ", c.text)));
  }
  var csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  var download = (name, type, body) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([body], { type }));
    a.download = name;
    a.click();
  };
  function exportCsv() {
    const cols = ["time", "username", "userId", "action", "result", "ticketId", "reason", "evidence", "note"];
    const lines = [cols.join(",")].concat(history.map((h) => cols.map((c) => csvCell(c === "time" ? new Date(h.time).toISOString() : h[c])).join(",")));
    download("pban-history.csv", "text/csv", lines.join("\n"));
  }
  function History() {
    useStoreVersion();
    const rows = history.slice(-30).reverse();
    return /* @__PURE__ */ __h("div", { className: "vc-pban-section" }, /* @__PURE__ */ __h("div", { className: "vc-pban-group" }, "History (", history.length, ")"), /* @__PURE__ */ __h("div", { style: { display: "flex", gap: 8, marginBottom: 8 } }, /* @__PURE__ */ __h("button", { className: "vc-pban-btn vc-pban-btn-ghost", onClick: exportCsv }, "Export CSV"), /* @__PURE__ */ __h("button", { className: "vc-pban-btn vc-pban-btn-ghost", onClick: () => {
      if (confirm("Delete all history?")) clearHistory();
    } }, "Clear")), /* @__PURE__ */ __h("div", { style: { maxHeight: 240, overflow: "auto", fontFamily: "monospace", fontSize: 12 } }, rows.map((h, i) => /* @__PURE__ */ __h("div", { key: i, style: { color: /error/.test(h.result) ? colors.fail : /terminated|skipped/.test(h.result) ? colors.warn : void 0 } }, new Date(h.time).toLocaleString(), " \xB7 ", h.action, " \xB7 ", h.username, " \xB7 ", h.result, h.ticketId ? ` \xB7 ${h.ticketId}` : "", h.note ? ` \xB7 ${h.note}` : "")), !rows.length && /* @__PURE__ */ __h("div", null, "No actions yet.")));
  }
  function Backup() {
    const [msg, setMsg] = useState("");
    return /* @__PURE__ */ __h("div", { className: "vc-pban-section" }, /* @__PURE__ */ __h("div", { className: "vc-pban-group" }, "Backup"), /* @__PURE__ */ __h("div", { className: "vc-pban-desc", style: { marginBottom: 8 } }, "Settings, history, handled/terminated marks, ticket counter and saved data. Use it before moving to a new build so nothing is lost."), /* @__PURE__ */ __h("div", { style: { display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" } }, /* @__PURE__ */ __h("button", { className: "vc-pban-btn vc-pban-btn-ghost", onClick: () => download("pbanhelper-backup.json", "application/json", JSON.stringify({ ...exportAll(), settings: settings.store }, null, 1)) }, "Export backup"), /* @__PURE__ */ __h("label", { className: "vc-pban-btn vc-pban-btn-ghost", style: { display: "inline-block", cursor: "pointer" } }, "Import backup", /* @__PURE__ */ __h("input", { type: "file", accept: ".json,application/json", style: { display: "none" }, onChange: async (e) => {
      const f = e.currentTarget.files?.[0];
      e.currentTarget.value = "";
      if (!f) return;
      try {
        const o = JSON.parse(await f.text());
        await restoreAll(o);
        if (o.settings && typeof o.settings === "object") {
          await set(SETTINGS_KEY, o.settings);
          await loadSettings();
        }
        setMsg("Backup imported.");
        toast("Backup imported.", "ok");
      } catch (err) {
        setMsg("Import failed (nothing changed): " + err.message);
      }
    } }))), msg && /* @__PURE__ */ __h("div", { style: { marginTop: 6, fontSize: 12 } }, msg));
  }
  function SettingsPanel() {
    const [tab, setTab] = useState(TABS[0]);
    const [q, setQ] = useState("");
    const query = q.trim().toLowerCase();
    const shown = query ? DEFS.filter((d) => (d.label + " " + (d.desc ?? "") + " " + d.key + " " + d.tab).toLowerCase().includes(query)) : DEFS.filter((d) => d.tab === tab);
    return /* @__PURE__ */ __h("div", { className: "vc-pban-panel" }, /* @__PURE__ */ __h("input", { className: "vc-pban-input", placeholder: "Search settings\u2026", value: q, onChange: (e) => setQ(e.currentTarget.value) }), !query && /* @__PURE__ */ __h("div", { className: "vc-pban-tabs" }, TABS.map((t) => /* @__PURE__ */ __h("button", { key: t, className: "vc-pban-tab" + (t === tab ? " vc-pban-tab-on" : ""), onClick: () => setTab(t) }, t))), query || tab !== "Tools" ? /* @__PURE__ */ __h("div", { className: "vc-pban-section" }, shown.map((d) => /* @__PURE__ */ __h(Field, { key: d.key, def: d })), !shown.length && /* @__PURE__ */ __h("div", { className: "vc-pban-desc" }, "No settings match.")) : /* @__PURE__ */ __h(__Frag, null, /* @__PURE__ */ __h(SelfTest, null), /* @__PURE__ */ __h(History, null), /* @__PURE__ */ __h(Backup, null)));
  }

  // modules/pbanhelper/tracker.ts
  var syncing = false;
  var missingWarned = false;
  function trackerObserve(msg) {
    if (!settings.store.trackerEnabled || !msg?.id) return;
    const me = UserStore.getCurrentUser()?.id;
    if (!me || interactionUserOf(msg) !== me) return;
    const stats = parseStats(msg);
    if (stats) {
      void applyStats(stats);
      return;
    }
    for (const e of embedsOf(msg)) {
      const t = e.title.toLowerCase();
      if (t === "ticket record") {
        if (snowflakeTime(msg.id) >= tracker.syncMsgTs) void trackerDelta(1, msg.id);
      } else if (t === "ticket record deleted") {
        if (snowflakeTime(msg.id) >= tracker.syncMsgTs) void trackerDelta(-1, msg.id);
      }
    }
  }
  async function applyStats(r) {
    if (tracker.seen.includes("stats:" + r.msgId)) return;
    await saveTracker({
      count: r.total,
      periodEnd: r.periodEnd,
      syncedAt: Date.now(),
      syncMsgTs: snowflakeTime(r.msgId),
      seen: [...tracker.seen, "stats:" + r.msgId].slice(-300)
    });
  }
  async function syncTracker(manual = false) {
    if (syncing) return;
    syncing = true;
    try {
      const s = settings.store;
      const channelId = String(s.commandChannelId).trim();
      if (!channelId) throw new Error("Set the command channel ID in the settings.");
      const me = UserStore.getCurrentUser().id;
      const ref = await resolveBot(channelId);
      if (!ref.stats) throw new Error("Could not find /view_ticketstats for the bot.");
      const ctx = { cancelled: false };
      const payload = buildInteraction(channelId, ref, ref.stats, null, {});
      await postInteraction(payload);
      const r = await waitForMessage({ channelId, nonce: payload.nonce, ctx, timeoutMs: 25e3, what: "/view_ticketstats reply" }, statsTest({ me }));
      await applyStats(r);
      if (manual) toast(`Ticket counter synced: ${r.total}`, "ok");
    } catch (e) {
      if (manual) toast("Ticket counter sync failed: " + e.message, "error");
      else if (!missingWarned) {
        missingWarned = true;
        console.warn("[AntiCheatHelper] ticket counter sync failed:", e.message);
      }
    } finally {
      syncing = false;
    }
  }
  var isSyncing = () => syncing;
  var timer;
  var stopObserver = null;
  var onFlux = (e) => {
    if (!e?.optimistic && e?.message) trackerObserve(e.message);
  };
  function startTracker() {
    stopObserver = addObserver(trackerObserve);
    FluxDispatcher.subscribe("MESSAGE_CREATE", onFlux);
    FluxDispatcher.subscribe("MESSAGE_UPDATE", onFlux);
    setTimeout(() => {
      if (settings.store.trackerEnabled && settings.store.autoSyncTracker && tracker.count === null) void syncTracker();
    }, 3e3);
    timer = setInterval(() => {
      const s = settings.store;
      if (!s.trackerEnabled || !s.autoSyncTracker) return;
      if (tracker.periodEnd && Date.now() > tracker.periodEnd + 6e4 && Date.now() - tracker.syncedAt > 5 * 6e4) void syncTracker();
    }, 6e4);
  }
  function stopTracker() {
    stopObserver?.();
    stopObserver = null;
    FluxDispatcher.unsubscribe("MESSAGE_CREATE", onFlux);
    FluxDispatcher.unsubscribe("MESSAGE_UPDATE", onFlux);
    clearInterval(timer);
  }

  // modules/pbanhelper/widget.ts
  var root = null;
  var timer2;
  var stopListen = null;
  var upd = () => {
  };
  var el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  var inAlertsChannel = () => {
    const m = location.pathname.match(/^\/channels\/[^/]+\/(\d+)/);
    return !!m && m[1] === String(settings.store.alertsChannelId).trim();
  };
  function startWidget() {
    root = el("div", "vc-pban-widget");
    root.id = "vc-pban-widget";
    root.addEventListener("keydown", (e) => e.stopPropagation());
    const row1 = el("div", "vc-w-row");
    const ticketBox = el("span", "vc-w-group");
    const tick = el("span", "vc-w-chip");
    const sync = el("button", "vc-w-btn", "\u27F3");
    sync.onclick = () => void syncTracker(true);
    ticketBox.append(tick, sync);
    const queueBox = el("span", "vc-w-group");
    const q = el("span", "vc-w-chip");
    const pause = el("button", "vc-w-btn", "\u23F8");
    pause.onclick = () => setPaused(!isPaused());
    queueBox.append(q, pause);
    row1.append(ticketBox, queueBox);
    root.append(row1);
    document.body.appendChild(root);
    upd = () => {
      if (!root) return;
      const s = settings.store;
      const visible = !!s.showWidget && inAlertsChannel();
      root.style.display = visible ? "" : "none";
      if (!visible) return;
      root.className = `vc-pban-widget vc-pban-corner-${s.widgetCorner}`;
      ticketBox.style.display = s.trackerEnabled ? "" : "none";
      tick.textContent = `\u{1F3AB} ${tracker.count ?? "?"}`;
      tick.title = tracker.syncedAt ? `Last synced ${new Date(tracker.syncedAt).toLocaleString()}${tracker.periodEnd ? `; period ends ${new Date(tracker.periodEnd).toLocaleString()}` : ""}` : "Not synced yet. Press \u27F3 or use /view_ticketstats.";
      sync.disabled = isSyncing();
      sync.title = "Sync with /view_ticketstats";
      const len = queueLength();
      q.textContent = `\u23F3 ${len}${isPaused() ? " (paused)" : ""}`;
      q.title = "Alerts in the queue (including the one running)";
      pause.textContent = isPaused() ? "\u25B6" : "\u23F8";
      pause.title = isPaused() ? "Resume the queue" : "Pause the queue";
    };
    stopListen = onChange(upd);
    timer2 = setInterval(upd, 500);
    upd();
  }
  function stopWidget() {
    clearInterval(timer2);
    stopListen?.();
    root?.remove();
    root = null;
  }

  // modules/pbanhelper/style.css
  var style_default = '.vc-pban-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 6px 0 4px; }\n.vc-pban-who { color: var(--text-muted); font-weight: 600; font-size: 12px; margin-right: 4px; }\n.vc-pban-badge { background: #1f8a4c; color: #fff; padding: 4px 10px; border-radius: 4px; font-weight: 700; font-size: 12px; }\n.vc-pban-badge-warn { background: #b07d12; }\n.vc-pban-badge-bad { background: #6b2a2a; }\n.vc-pban-note { color: #f0b232; font-weight: 600; font-size: 12px; }\n.vc-pban-select { background: var(--background-secondary, #2b2d31); color: var(--text-normal); border: 1px solid var(--border-subtle, #3f4147); border-radius: 4px; padding: 4px; font-size: 12px; }\n\n.vc-pban-btn { border: 0; border-radius: 4px; padding: 6px 11px; font: 600 12px/1 sans-serif; color: #fff; cursor: pointer; }\n.vc-pban-btn[disabled] { opacity: 0.45; cursor: not-allowed; }\n.vc-pban-btn-danger { background: #d83c3e; }\n.vc-pban-btn-danger:not([disabled]):hover { background: #b8302f; }\n.vc-pban-btn-primary { background: #5865f2; }\n.vc-pban-btn-primary:not([disabled]):hover { background: #4752c4; }\n.vc-pban-btn-ghost { background: #3a3c43; }\n.vc-pban-btn-ghost:hover { background: #4a4d55; }\n\nli:has(.vc-pban-dupe) [class*="embedWrapper"] { opacity: 0.45; }\n\n/* toasts: top of the screen */\n#vc-pban-toasts { position: fixed; left: 50%; top: 56px; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 8px; z-index: 100000; pointer-events: none; }\n.vc-pban-toast { display: flex; align-items: center; gap: 12px; pointer-events: auto; background: var(--background-surface-high, #2b2d31); color: var(--text-default, #dbdee1); border: 1px solid var(--border-subtle, #3f4147); border-radius: 8px; padding: 12px 14px 12px 18px; font-size: 15px; font-weight: 500; max-width: 560px; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45); animation: vc-pban-toast-in 0.18s ease-out; transition: opacity 0.35s, transform 0.35s; }\n.vc-pban-toast-ok { border-left: 4px solid #23a559; }\n.vc-pban-toast-error { border-left: 4px solid #f23f42; }\n.vc-pban-toast-warn { border-left: 4px solid #f0b232; }\n.vc-pban-toast-out { opacity: 0; transform: translateY(-6px); }\n.vc-pban-toast-mute { background: transparent; border: 0; cursor: pointer; font-size: 15px; opacity: 0.6; padding: 2px 4px; }\n.vc-pban-toast-mute:hover { opacity: 1; }\n@keyframes vc-pban-toast-in { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: none; } }\n\n/* settings panel */\n.vc-pban-panel { margin-top: 12px; color: var(--text-normal); }\n.vc-pban-section { margin-top: 18px; }\n.vc-pban-group { font-weight: 700; font-size: 16px; margin-bottom: 8px; border-bottom: 1px solid var(--border-subtle, #3f4147); padding-bottom: 4px; }\n.vc-pban-field { margin: 10px 0; }\n.vc-pban-label { font-weight: 600; font-size: 13px; margin-bottom: 4px; }\n.vc-pban-desc { color: var(--text-muted); font-size: 12px; margin-top: 3px; }\n.vc-pban-check { display: flex; gap: 8px; align-items: center; font-weight: 600; font-size: 13px; }\n.vc-pban-input { width: 100%; box-sizing: border-box; background: var(--background-secondary, #2b2d31); color: var(--text-normal); border: 1px solid var(--border-subtle, #3f4147); border-radius: 4px; padding: 7px 9px; font-size: 13px; }\n\n.vc-pban-badge-dim { background: #3a3c43; }\n\n/* settings tabs */\n.vc-pban-tabs { display: flex; flex-wrap: wrap; gap: 4px; margin: 12px 0 4px; border-bottom: 1px solid var(--border-subtle, #3f4147); }\n.vc-pban-tab { background: transparent; color: var(--text-muted); border: 0; border-bottom: 2px solid transparent; padding: 8px 12px; font-weight: 600; font-size: 13px; cursor: pointer; }\n.vc-pban-tab:hover { color: var(--text-normal); }\n.vc-pban-tab-on { color: var(--text-normal); border-bottom-color: #5865f2; }\n\n/* corner widget (alerts channel only) */\n.vc-pban-widget { position: fixed; z-index: 1000; display: flex; flex-direction: column; gap: 6px; padding: 8px 10px; background: var(--background-surface-high, #2b2d31); color: var(--text-normal, #dbdee1); border: 1px solid var(--border-subtle, #3f4147); border-radius: 8px; box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4); font-size: 13px; max-width: 420px; }\n.vc-pban-corner-bottom-right { right: 20px; bottom: 90px; }\n.vc-pban-corner-bottom-left { left: 330px; bottom: 90px; }\n.vc-pban-corner-top-right { right: 20px; top: 56px; }\n.vc-pban-corner-top-left { left: 330px; top: 56px; }\n.vc-w-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }\n.vc-w-group { display: inline-flex; align-items: center; gap: 4px; }\n.vc-w-chip { font-weight: 700; }\n.vc-w-btn { background: #3a3c43; color: #fff; border: 0; border-radius: 4px; padding: 4px 9px; font-size: 12px; font-weight: 600; cursor: pointer; }\n.vc-w-btn:hover:not([disabled]) { background: #4a4d55; }\n.vc-w-btn[disabled] { opacity: 0.45; cursor: not-allowed; }\n.vc-w-danger { background: #d83c3e; }\n.vc-w-danger:hover:not([disabled]) { background: #b8302f; }\n.vc-w-input { width: 62px; background: var(--background-secondary, #1e1f22); color: var(--text-normal); border: 1px solid var(--border-subtle, #3f4147); border-radius: 4px; padding: 3px 6px; font-size: 12px; }\n.vc-w-all { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 600; cursor: pointer; }\n.vc-w-kw { width: 170px; }\n';

  // modules/pbanhelper/toolbar.tsx
  function parseAlert(message) {
    const s = settings.store;
    if (message.channel_id !== String(s.alertsChannelId).trim()) return null;
    const embed = message.embeds?.find((e) => kwMatch(e.rawTitle, s.alertTitles));
    if (!embed) return null;
    const desc = embed.rawDescription ?? "";
    return parseAlertParts(desc, desc + " " + (embed.fields ?? []).map((f) => f.rawValue).join(" "));
  }
  var ago = (ms) => {
    const m = Math.round((Date.now() - ms) / 6e4);
    if (m < 1) return "just now";
    if (m < 60) return m + "m ago";
    const h = Math.round(m / 60);
    return h < 48 ? h + "h ago" : Math.round(h / 24) + "d ago";
  };
  var fmt = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
  async function start(message, info, reason, force = false) {
    const s = settings.store;
    if (!validName(info.username) && !info.userId) return toast("This alert has neither a readable username nor a Roblox ID. Nothing was sent.", "error");
    if (s.strictId && !info.userId) return toast('Could not read the Roblox ID from this alert, so nothing was sent. (Turn off "Require Roblox ID" in the settings to allow this.)', "error");
    const guildId = ChannelStore.getChannel(message.channel_id)?.guild_id ?? "@me";
    const job = {
      jobId: `${message.id}-${Date.now()}`,
      username: info.username,
      userId: info.userId,
      evidence: `https://discord.com/channels/${guildId}/${message.channel_id}/${message.id}`,
      messageId: message.id,
      reason,
      key: userKey(info),
      force
    };
    const { pos } = enqueue(job);
    if (pos > 1) toast(`Queued "${info.username}" (position ${pos}). Esc stops everything.`);
    else progress(`Started "${info.username}". Esc stops everything.`);
  }
  async function startUnban(info, entry) {
    const reason = String(settings.store.unbanReason || "False ban");
    const ok = await confirmDialog("Unban this player?", [
      `Unban ${entry.username || info.username}${info.userId ? ` (${info.userId})` : ""} with the reason "${reason}"`,
      entry.ticketId ? `and delete the ticket record ${entry.ticketId}.` : "(no ticket record was logged for this ban).",
      "",
      "This only undoes a ban you logged through this plugin. Afterwards every alert of this player can be handled again."
    ], "Unban");
    if (!ok) return;
    const job = {
      jobId: `${entry.messageId}-u${Date.now()}`,
      kind: "unban",
      username: entry.username || info.username,
      userId: info.userId,
      evidence: "",
      messageId: entry.messageId,
      reason,
      key: userKey(info),
      ticketId: entry.ticketId || void 0
    };
    enqueue(job);
    progress(`Unbanning "${info.username}"\u2026`);
  }
  function PBanToolbar({ message }) {
    useStoreVersion();
    const presets = getPresets();
    const [reason, setReason] = useState(presets[0]);
    const info = parseAlert(message);
    if (!info) return null;
    const key = userKey(info);
    const done = handled[message.id];
    const term = terminated[key];
    const unb = unbanned[message.id];
    const other = !done ? latestForUser(key, message.id) : void 0;
    const dupe = other && (other.status === "banned" || other.status === "already") ? other : void 0;
    const busy = isBusyKey(key);
    const status = busy ? busyText(key, message.id) : "";
    const chosen = presets.includes(reason) ? reason : presets[0];
    const muted = isMuted();
    const badge = (h) => h.status === "banned" ? h.ticketId ? `Banned \u2713 ${h.ticketId}` : "Banned \u2713 (ticket NOT logged)" : h.status === "already" ? "Already banned" + (h.ticketId ? ` \xB7 ${h.ticketId}` : "") : `Logged \u2713 ${h.ticketId}`;
    const handledButtons = (h) => /* @__PURE__ */ __h(__Frag, null, h.status === "banned" && /* @__PURE__ */ __h("button", { className: "vc-pban-btn vc-pban-btn-ghost", disabled: busy, title: `Unban (${settings.store.unbanReason})${h.ticketId ? ` and delete ${h.ticketId}` : ""}`, onClick: () => startUnban(info, h) }, "Unban"), /* @__PURE__ */ __h("button", { className: "vc-pban-btn vc-pban-btn-ghost", disabled: busy, title: "Only forget this mark (nothing is unbanned)", onClick: () => resetHandled(h.messageId) }, "Forget"));
    return /* @__PURE__ */ __h("div", { className: "vc-pban-toolbar" + (dupe || term ? " vc-pban-dupe" : "") }, /* @__PURE__ */ __h("span", { className: "vc-pban-who" }, info.username || "(name unknown)", " \xB7 ", info.userId || "no ID"), term ? /* @__PURE__ */ __h(__Frag, null, /* @__PURE__ */ __h("span", { className: "vc-pban-badge vc-pban-badge-bad" }, "\u26D4 Roblox account ", term.status.toLowerCase()), /* @__PURE__ */ __h("button", { className: "vc-pban-btn vc-pban-btn-ghost", title: "Forget the terminated mark", onClick: () => clearTerminated(key) }, "Forget")) : done ? /* @__PURE__ */ __h(__Frag, null, /* @__PURE__ */ __h("span", { className: "vc-pban-badge" + (done.status === "banned" && !done.ticketId ? " vc-pban-badge-warn" : "") }, badge(done)), handledButtons({ ...done, messageId: message.id }), busy && /* @__PURE__ */ __h("span", { className: "vc-pban-note" }, status)) : dupe ? /* @__PURE__ */ __h(__Frag, null, /* @__PURE__ */ __h("span", { className: "vc-pban-badge vc-pban-badge-dim", title: `Handled ${ago(dupe.time)} via another alert` }, "Duplicate: ", badge(dupe)), handledButtons(dupe), busy && /* @__PURE__ */ __h("span", { className: "vc-pban-note" }, status)) : unb ? /* @__PURE__ */ __h(__Frag, null, /* @__PURE__ */ __h("span", { className: "vc-pban-badge vc-pban-badge-warn", title: unb.text }, "\u21A9 Unbanned ", new Date(unb.time).toLocaleDateString(), ": not banned"), /* @__PURE__ */ __h("button", { className: "vc-pban-btn vc-pban-btn-danger", disabled: busy, title: "Skip the unban check and ban anyway", onClick: () => start(message, info, chosen, true) }, "Ban anyway"), /* @__PURE__ */ __h("button", { className: "vc-pban-btn vc-pban-btn-ghost", onClick: () => clearUnbanned(message.id) }, "Forget"), busy && /* @__PURE__ */ __h("span", { className: "vc-pban-note" }, status)) : /* @__PURE__ */ __h(__Frag, null, presets.length > 1 && /* @__PURE__ */ __h("select", { className: "vc-pban-select", value: chosen, disabled: busy, onChange: (e) => setReason(e.currentTarget.value) }, presets.map((p) => /* @__PURE__ */ __h("option", { key: p, value: p }, p))), /* @__PURE__ */ __h("button", { className: "vc-pban-btn vc-pban-btn-danger", disabled: busy, onClick: () => start(message, info, chosen) }, presets.length > 1 ? "\u{1F528} PBan" : `\u{1F528} PBan: ${chosen}`), busy && /* @__PURE__ */ __h("span", { className: "vc-pban-note" }, status)), /* @__PURE__ */ __h("button", { className: "vc-pban-btn vc-pban-btn-ghost", title: muted ? "Unmute notifications" : `Hide notifications for ${settings.store.muteSeconds} seconds`, onClick: () => muted ? unmute() : mute() }, muted ? `\u{1F515} ${fmt(muteRemaining())}` : "\u{1F515}"));
  }

  // modules/pbanhelper/index.tsx
  var STYLE_ID = "vc-pban-style";
  function onKeyDown(e) {
    if (e.key === "Escape" && isActive()) {
      stopAll();
      toast("Stopped.");
    }
  }
  function onNewMessage(e) {
    const s = settings.store;
    if (!s.notifyOnNewAlert || e.optimistic || e.channelId !== String(s.alertsChannelId).trim()) return;
    const embed = embedsOf(e.message).find((x) => kwMatch(x.title, s.notifyKeywords));
    if (!embed) return;
    beep("alert");
    if (s.desktopNotify) showNotification({ title: embed.title, body: embed.description.replace(/[`*]/g, "").slice(0, 120) });
  }
  async function quietCheck() {
    try {
      const bad = (await runSelfTest(UserStore.getCurrentUser().id)).filter((c) => c.status === "fail");
      if (bad.length) toast(`AntiCheatHelper setup problem: ${bad[0].text}${bad.length > 1 ? ` (+${bad.length - 1} more, see Settings \u2192 Tools \u2192 Self-test)` : ""}`, "warn");
    } catch {
    }
  }
  var index_default = {
    id: "pbanhelper",
    name: "AntiCheatHelper",
    version: "2.5.1 lite",
    api: 1,
    async start() {
      await loadSettings();
      await loadState();
      document.getElementById(STYLE_ID)?.remove();
      const style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = style_default;
      document.head.appendChild(style);
      addMessageAccessory("AntiCheatHelper", (props) => /* @__PURE__ */ __h(PBanToolbar, { message: props.message }));
      FluxDispatcher.subscribe("MESSAGE_CREATE", onNewMessage);
      document.addEventListener("keydown", onKeyDown, true);
      startTracker();
      startWidget();
      if (settings.store.startupCheck) setTimeout(quietCheck, 5e3);
    },
    stop() {
      removeMessageAccessory("AntiCheatHelper");
      FluxDispatcher.unsubscribe("MESSAGE_CREATE", onNewMessage);
      document.removeEventListener("keydown", onKeyDown, true);
      document.getElementById(STYLE_ID)?.remove();
      document.getElementById("vc-pban-toasts")?.remove();
      stopTracker();
      stopWidget();
      resetTimers();
      stopAll();
    },
    SettingsPanel,
    // used by the offline simulation tests
    __test: { enqueue, settings, state: state_exports, toast: toast_exports, PBanToolbar, queueLength, setPaused, isPaused, syncTracker, parseAlertParts, unbanRegex }
  };
  return __toCommonJS(index_exports);
})();
return VModule.default;
