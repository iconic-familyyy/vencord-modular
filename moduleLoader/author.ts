import { FluxDispatcher } from "@webpack/common";

import { AUTHOR_AVATAR, AUTHOR_NAME } from "./authorAvatar";

// Vencord shows plugin authors without a Discord id as a "dummy" user with the default avatar.
// It announces each dummy user through a USER_UPDATE event, so we give that one user our own picture
// (used by both the small thumbnail and the big popup).
function onUserUpdate(e: any) {
    const u = e?.user;
    if (!u || u.username !== AUTHOR_NAME || u.__vcAvatar) return;
    try {
        Object.defineProperty(u, "getAvatarURL", { value: () => AUTHOR_AVATAR, configurable: true, writable: true });
        Object.defineProperty(u, "__vcAvatar", { value: true, configurable: true });
    } catch { /* frozen record: keep the default avatar */ }
}

export const startAuthorAvatar = () => FluxDispatcher.subscribe("USER_UPDATE", onUserUpdate);
export const stopAuthorAvatar = () => FluxDispatcher.unsubscribe("USER_UPDATE", onUserUpdate);
