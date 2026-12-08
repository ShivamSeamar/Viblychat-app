export const host = process.env.REACT_APP_API_URL || "https://viblychat-app.onrender.com" ;
export const localStorageKey =
  process.env.REACT_APP_LOCALHOST_KEY || "chat-app-current-user" ;

const fallbackAvatarSvg =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><circle cx="40" cy="40" r="40" fill="#9a86f3"/><circle cx="40" cy="31" r="14" fill="#fff"/><path d="M14 74c2-15 12-23 26-23s24 8 26 23" fill="#fff"/></svg>';

const svgDataUrl = (svg) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

export const getAvatarSrc = (value) => {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw) return svgDataUrl(fallbackAvatarSvg);
  if (/^data:image\/(?:png|jpe?g|gif|webp);base64,/i.test(raw)) return raw;

  const decodeBase64Svg = (payload) => {
    try {
      const binary = atob(payload.replace(/\s/g, ""));
      const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
      const svg = new TextDecoder().decode(bytes);
      return svg.includes("<svg") ? svgDataUrl(svg) : null;
    } catch (_error) {
      return null;
    }
  };

  const dataUrlMatch = raw.match(/^data:image\/svg\+xml(;[^,]*)?,(.*)$/i);
  if (dataUrlMatch) {
    const header = dataUrlMatch[1] || "";
    const payload = dataUrlMatch[2];
    if (/(?:^|;)base64$/i.test(header)) {
      return decodeBase64Svg(payload) || svgDataUrl(fallbackAvatarSvg);
    }
    try {
      const svg = decodeURIComponent(payload);
      return svg.includes("<svg") ? svgDataUrl(svg) : svgDataUrl(fallbackAvatarSvg);
    } catch (_error) {
      return svgDataUrl(fallbackAvatarSvg);
    }
  }

  const base64Match = raw.match(/^data:image\/svg\+xml;base64,(.*)$/i);
  if (raw.startsWith("<svg")) return svgDataUrl(raw);
  const decodedBase64 = decodeBase64Svg(base64Match ? base64Match[1] : raw);
  if (decodedBase64) return decodedBase64;

  try {
    const decoded = decodeURIComponent(raw);
    if (decoded.includes("<svg")) return svgDataUrl(decoded);
  } catch (_error) {
    // Invalid legacy avatar data falls through to the safe placeholder.
  }
  return svgDataUrl(fallbackAvatarSvg);
};

export const loginRoute = `${host}/api/auth/login`;
export const registerRoute = `${host}/api/auth/register`;
export const logoutRoute = `${host}/api/auth/logout`;
export const allUsersRoute = `${host}/api/auth/allusers`;
export const sendMessageRoute = `${host}/api/messages/addmsg`;
export const recieveMessageRoute = `${host}/api/messages/getmsg`;
export const setAvatarRoute = `${host}/api/auth/setavatar`;
