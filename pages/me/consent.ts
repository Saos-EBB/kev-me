// The visitor's yes to YouTube for the commit clock's music (contact.ts),
// remembered in this browser until withdrawn on /datenschutz (legal.ts) or
// the site's data is cleared.
const KEY = "kev-yt-consent";

export function hasConsent() {
  try { return localStorage.getItem(KEY) === "1"; } catch { return false; }
}
export function grantConsent() {
  try { localStorage.setItem(KEY, "1"); } catch { /* storage blocked: asked again next time */ }
}
export function revokeConsent() {
  try { localStorage.removeItem(KEY); } catch { /* storage blocked: nothing was stored */ }
}
