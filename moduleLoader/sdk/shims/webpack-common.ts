// Used ONLY when building a module file (build-modules.mjs): maps "@webpack/common" to the `Vencord`
// object the loader passes in at runtime. Every lookup happens at call time, so nothing is captured too early.
const C = (): any => Vencord.Webpack.Common;
const lazy = (name: string): any => new Proxy({}, {
    get: (_t, key) => {
        const o = C()[name];
        const v = o?.[key as any];
        return typeof v === "function" ? v.bind(o) : v;
    }
});
const hook = (name: string): any => (...a: any[]) => C()[name](...a);

export const RestAPI = lazy("RestAPI");
export const FluxDispatcher = lazy("FluxDispatcher");
export const UserStore = lazy("UserStore");
export const ChannelStore = lazy("ChannelStore");
export const GuildStore = lazy("GuildStore");
export const GuildMemberStore = lazy("GuildMemberStore");
export const MessageStore = lazy("MessageStore");
export const SelectedChannelStore = lazy("SelectedChannelStore");
export const SelectedGuildStore = lazy("SelectedGuildStore");
export const AuthenticationStore = lazy("AuthenticationStore");
export const Alerts = lazy("Alerts");
export const React = lazy("React");
export const useState: any = hook("useState");
export const useEffect: any = hook("useEffect");
export const useRef: any = hook("useRef");
export const useMemo: any = hook("useMemo");
export const useCallback: any = hook("useCallback");
