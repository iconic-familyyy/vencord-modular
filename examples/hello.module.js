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

  // modules/hello/index.tsx
  var index_exports = {};
  __export(index_exports, {
    default: () => index_default
  });

  // sdk/shims/datastore.ts
  var D = () => Vencord.Api.DataStore;
  var get = (key) => D().get(key);
  var set = (key, value) => D().set(key, value);

  // sdk/shims/accessories.ts
  var A = () => Vencord.Api.MessageAccessories;
  var addMessageAccessory = (...a) => A().addMessageAccessory(...a);
  var removeMessageAccessory = (...a) => A().removeMessageAccessory(...a);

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

  // modules/hello/index.tsx
  var KEY = "hello_minWords";
  var minWords = 40;
  var wordCount = (s) => s.trim() ? s.trim().split(/\s+/).length : 0;
  function Settings() {
    const [v, setV] = useState(minWords);
    return /* @__PURE__ */ __h("div", null, /* @__PURE__ */ __h("div", { style: { fontWeight: 600, marginBottom: 4 } }, "Show a word count under messages with at least this many words"), /* @__PURE__ */ __h(
      "input",
      {
        type: "number",
        min: 1,
        value: v,
        style: { width: 90 },
        onChange: (e) => {
          const n = Math.max(1, Number(e.currentTarget.value) || 1);
          setV(n);
          minWords = n;
          void set(KEY, n);
        }
      }
    ));
  }
  var index_default = {
    id: "hello",
    // unique id: importing another file with the same id UPDATES this module
    name: "Hello (example)",
    version: "1.0.0",
    api: 1,
    // the loader's module API version
    async start() {
      minWords = await get(KEY) ?? 40;
      addMessageAccessory("HelloModule", (props) => {
        const n = wordCount(props.message?.content ?? "");
        return n >= minWords ? /* @__PURE__ */ __h("div", { style: { fontSize: 11, opacity: 0.6 } }, "\u{1F4CF} ", n, " words") : null;
      });
    },
    stop() {
      removeMessageAccessory("HelloModule");
    },
    SettingsPanel: Settings
  };
  return __toCommonJS(index_exports);
})();
return VModule.default;
