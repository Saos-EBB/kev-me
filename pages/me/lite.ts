// LITE: the cheaper /me for phones, decided once per page load, like the old
// site's LITE (src/core/viewport.ts in kev.dev). An inline script in the
// <head> of pages/me/index.html (and /mockup) sets html.lite before the first
// paint, so CSS can scope its cheaper styles with `.lite …` from the start:
//   narrow screen (max-width 900px), or touch without hover (tablets);
//   ?lite / ?full in the URL force it either way (for comparing).
// Under LITE: native scroll (no Lenis), the hologram and the panels without
// their expensive parts (scan mask, drop-shadow chains, header blur), the
// background shader at a lower frame rate. The page itself stays the same.
// Crossing the breakpoint later (rotating, resizing) changes nothing: both
// modes work at every width, LITE is only cheaper.
//
// The head script, kept in sync with `decide` below:
// <script>try{var q=new URLSearchParams(location.search),m=function(s){return matchMedia(s).matches};if(q.has("lite")||!q.has("full")&&(m("(max-width: 900px)")||m("(hover: none) and (pointer: coarse)")))document.documentElement.classList.add("lite")}catch(e){}</script>

const decide = () => {
  const q = new URLSearchParams(location.search);
  if (q.has("lite")) return true;
  if (q.has("full")) return false;
  return matchMedia("(max-width: 900px)").matches || matchMedia("(hover: none) and (pointer: coarse)").matches;
};

const html = document.documentElement;
// a page without the head script decides here (later than the first paint)
if (decide()) html.classList.add("lite");

/** true: the cheap mode (phones, tablets), see above */
export const lite = html.classList.contains("lite");
