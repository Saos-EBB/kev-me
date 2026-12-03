// My business card in the devtools console, for whoever opens them: a
// hello, mail, GitHub, CV. (index.html has the same card as a comment at the top.)
const pink = "color:#f25fd0", mint = "color:#3be8b0", soft = "color:#a8a396";

export function devtoolsCard() {
  console.log(
    "%c我 %cKEVIN SCHABERL%c  |  SAØSGØNE\n" +
      "%cJunior Software Developer · Raum Linz / remote\n\n" +
      "%cDu schaust dir den Code an? Dann reden wir.\nLooking at the source? Let's talk.\n\n" +
      "%c✉  kevin.schaberl.work@gmail.com\n⌥  https://github.com/Saos-EBB\n⇩  " + location.origin + "/cv/lebenslauf-kevin-schaberl-dark.pdf",
    `${mint};font-size:28px;font-weight:700`,
    `${pink};font-size:20px;font-weight:700;letter-spacing:.06em`,
    `${soft};font-size:12px`,
    `${soft};font-size:12px`,
    "font-size:13px",
    `${pink};font-size:13px`,
  );
}
