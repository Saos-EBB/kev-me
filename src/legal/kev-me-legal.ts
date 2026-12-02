// The legal pages of kev-me (/impressum, /datenschutz, /herkunft), DE and EN.
// The Impressum comes from legal-content.ts (it came along with the History,
// with ru/ja for the older pages) plus a pointer to /herkunft. The privacy
// policy is written here for what these pages actually do (Stand Dezember
// 2026): legal-content.ts still describes the old kev.dev with its music
// player, Java runner and face tool, none of which is on kev-me.
import { IMPRESSUM } from "./legal-content";
import { herkunftHtml } from "../provenance/page";

type Lang = "de" | "en";
export type Doc = "IMPRESSUM" | "DATENSCHUTZ" | "HERKUNFT";

const MAIL = `<a href="mailto:kevin.schaberl.work@gmail.com">kevin.schaberl.work@gmail.com</a>`;
const DSB = `<a href="https://www.dsb.gv.at" target="_blank" rel="noopener noreferrer">dsb.gv.at</a>`;
const ARROW = `<svg class="nosale-arrow" viewBox="0 0 54 54" aria-hidden="true"><path d="M4 27h38M30 13l14 14-14 14" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ext = (href: string, text: string) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${text}</a>`;

const DATENSCHUTZ: Record<Lang, string> = {
  de: `
      <h1 class="legal-title">Datenschutzerklärung</h1>
      <p class="legal-note">Stand: Dezember 2026</p>

      <div class="nosale" role="note">${ARROW}<div class="nosale-box"><strong>Hier wird nichts verkauft.</strong><p>Diese Seite ist ein Portfolio. Sie zeigt nur meine Arbeit: Es werden keine Waren oder Dienstleistungen angeboten, nichts kostet Geld und über diese Seite kommt kein Vertrag zustande.</p></div></div>

      <h2>Verantwortlicher</h2>
      <p>
        Kevin Schaberl, Ottensheim, Österreich<br />
        ${MAIL}
      </p>

      <h2>Wofür diese Erklärung gilt</h2>
      <p>
        Für die Seiten unter kev-me.vercel.app: /me, /mockup, /links,
        /herkunft, /impressum und /datenschutz. Meine anderen Seiten
        (etwa kev-less, kev-active, kev-ct, kev-legacy oder die
        YourBrand-Konzeptseite) laufen als eigene Auftritte unter eigenen
        Adressen; für sie gilt jeweils deren eigene Erklärung.
      </p>

      <h2>Kurz gesagt</h2>
      <p>
        Keine Cookies. Keine Analyse-, Statistik- oder Trackingwerkzeuge,
        auch nicht die von Vercel. Keine eingebetteten Inhalte Dritter
        (kein YouTube, keine Karten, keine Schriften von Google). Schriften,
        Bilder, Videos, Skripte und der Lebenslauf (PDF) liegen alle auf
        demselben Server wie die Seite. Beim Besuch geht deshalb keine
        Anfrage an einen anderen Anbieter als den Hoster.
      </p>

      <h2>Hosting und Serverprotokolle</h2>
      <p>
        Die Seiten werden von <strong>Vercel Inc.</strong> (440 N Barranca
        Ave #4133, Covina, CA 91723, USA) über ein weltweites Netz von
        Servern ausgeliefert. Bei jedem Aufruf verarbeitet Vercel
        technische Zugriffsdaten: IP-Adresse, Zeitpunkt, aufgerufene
        Adresse, Browser- und Systemkennung und die verweisende Seite. Ohne
        diese Daten kann keine Seite ausgeliefert werden. Vercel speichert
        sie in Protokollen, die nach kurzer Zeit gelöscht werden; ich
        nutze sie nicht für Statistiken oder Profile. Rechtsgrundlage ist
        mein berechtigtes Interesse an einer sicheren, funktionierenden
        Auslieferung (Art. 6 Abs. 1 lit. f DSGVO).
      </p>
      <p>
        <strong>Übermittlung in die USA:</strong> Vercel sitzt in den USA,
        die Daten können also in ein Drittland gehen. Vercel ist nach dem
        EU-US Data Privacy Framework zertifiziert (Art. 45 DSGVO);
        zusätzlich gelten die Standardvertragsklauseln der EU-Kommission
        aus Vercels Auftragsverarbeitungsvertrag. Mehr:
        ${ext("https://vercel.com/legal/privacy-policy", "vercel.com/legal/privacy-policy")}
      </p>

      <h2>Speicher in Ihrem Browser</h2>
      <p>
        Die Seiten merken sich ein paar Einstellungen, die Sie selbst
        wählen, im lokalen Speicher (localStorage) Ihres Browsers. Das sind
        keine Cookies; nichts davon wird an mich oder an Dritte übertragen,
        und es enthält nichts, was Sie identifiziert:
      </p>
      <ul>
        <li><code>kev-me-lang</code>: die gewählte Sprache (DE/EN) auf /me, /mockup und den Rechtsseiten</li>
        <li><code>kev-look</code>: die gewählte Farbwelt</li>
        <li><code>kev-me-xray</code>: ob der Röntgen-Schalter an ist</li>
        <li><code>kev-lang</code>: die gewählte Sprache auf /links</li>
        <li><code>kev-soft-reload</code> (Sitzungsspeicher, /links): die Seitenfarbe für den Übergang beim Sprachwechsel, wird sofort nach dem Neuladen gelöscht</li>
      </ul>
      <p>
        Ein Eintrag entsteht erst, wenn Sie die Einstellung ändern. Er ist
        nötig, damit die Seite Ihre Wahl beim nächsten Aufruf beachtet
        (§ 165 Abs. 3 TKG 2021: unbedingt erforderlich für den von Ihnen
        gewünschten Dienst). Löschen können Sie ihn jederzeit über die
        Website-Daten in Ihrem Browser. Ohne gespeicherte Wahl richtet sich
        die Sprache nach der Spracheinstellung Ihres Browsers; das wird nur
        in Ihrem Browser abgefragt, nicht übertragen.
      </p>

      <h2>Kontakt per E-Mail</h2>
      <p>
        Wenn Sie mir über den E-Mail-Link schreiben, öffnet sich Ihr
        eigenes Mailprogramm; die Seite selbst hat kein Formular. Ich
        verarbeite Ihre Angaben, um Ihre Anfrage zu beantworten.
        Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO, geht es um eine
        Stelle oder einen Auftrag, Art. 6 Abs. 1 lit. b DSGVO. Mein
        Postfach liegt bei Google (Gmail, Google Ireland Limited, Gordon
        House, Barrow Street, Dublin 4, Irland); E-Mails an mich
        verarbeitet daher auch Google. Ich lösche Nachrichten, sobald sie
        nicht mehr gebraucht werden und keine Aufbewahrungspflicht
        entgegensteht.
      </p>

      <h2>Links zu anderen Seiten</h2>
      <p>
        Die Seiten verlinken auf GitHub und auf meine anderen Seiten.
        Erst wenn Sie einen solchen Link anklicken, verlassen Sie diese
        Seite; der Betreiber des Ziels erhält dann Ihre IP-Adresse und
        meist die Information, von welcher Seite Sie kommen. Dafür gilt
        dessen Datenschutzerklärung, bei GitHub:
        ${ext("https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement", "GitHub General Privacy Statement")}.
      </p>

      <h2>Bilder und KI</h2>
      <p>
        Wie die Bilder und Clips auf diesen Seiten entstanden sind, auch
        welche mit Hilfe eines KI-Bildmodells, steht unter
        <a href="/herkunft">Herkunft</a>. Beim Ansehen werden dafür keine
        Daten an einen KI-Anbieter übertragen.
      </p>

      <h2>Ihre Rechte</h2>
      <p>
        Sie haben das Recht auf Auskunft, Berichtigung, Löschung,
        Einschränkung der Verarbeitung, Datenübertragbarkeit und
        Widerspruch (Art. 15 bis 21 DSGVO). Schreiben Sie mir dafür an
        ${MAIL}. Es gibt keine automatisierte Entscheidungsfindung und
        kein Profiling.
      </p>
      <p>
        Außerdem können Sie sich bei der Aufsichtsbehörde
        beschweren:<br />
        <strong>Österreichische Datenschutzbehörde</strong>,
        Barichgasse 40–42, 1030 Wien, ${DSB}
      </p>
    `,
  en: `
      <h1 class="legal-title">Privacy policy</h1>
      <p class="legal-note">As of December 2026</p>

      <div class="nosale" role="note">${ARROW}<div class="nosale-box"><strong>Nothing is for sale here.</strong><p>This site is a portfolio. It only shows my work: no goods or services are offered, nothing costs money and no contract is concluded through this site.</p></div></div>

      <h2>Controller</h2>
      <p>
        Kevin Schaberl, Ottensheim, Austria<br />
        ${MAIL}
      </p>

      <h2>What this policy covers</h2>
      <p>
        The pages at kev-me.vercel.app: /me, /mockup, /links, /herkunft,
        /impressum and /datenschutz. My other sites (such as kev-less,
        kev-active, kev-ct, kev-legacy or the YourBrand concept page) run
        as separate sites at their own addresses; each has its own policy.
      </p>

      <h2>In short</h2>
      <p>
        No cookies. No analytics, statistics or tracking tools, not
        Vercel's either. No embedded third-party content (no YouTube, no
        maps, no Google Fonts). Fonts, images, videos, scripts and the CV
        (PDF) are all served from the same server as the site. So a visit
        sends no request to any provider other than the host.
      </p>

      <h2>Hosting and server logs</h2>
      <p>
        The pages are delivered by <strong>Vercel Inc.</strong> (440 N
        Barranca Ave #4133, Covina, CA 91723, USA) through a worldwide
        network of servers. On every request Vercel processes technical
        access data: IP address, time, requested address, browser and
        system identifier and the referring page. No page can be delivered
        without it. Vercel keeps it in logs that are deleted after a short
        time; I don't use them for statistics or profiles. The legal basis
        is my legitimate interest in secure, working delivery
        (Art. 6(1)(f) GDPR).
      </p>
      <p>
        <strong>Transfer to the USA:</strong> Vercel is based in the USA,
        so data may go to a third country. Vercel is certified under the
        EU-US Data Privacy Framework (Art. 45 GDPR); in addition the
        European Commission's standard contractual clauses in Vercel's data
        processing agreement apply. More:
        ${ext("https://vercel.com/legal/privacy-policy", "vercel.com/legal/privacy-policy")}
      </p>

      <h2>Storage in your browser</h2>
      <p>
        The pages remember a few settings you choose yourself in your
        browser's local storage. These are not cookies; none of it is sent
        to me or to anyone else, and none of it identifies you:
      </p>
      <ul>
        <li><code>kev-me-lang</code>: the chosen language (DE/EN) on /me, /mockup and the legal pages</li>
        <li><code>kev-look</code>: the chosen colorway</li>
        <li><code>kev-me-xray</code>: whether the X-ray switch is on</li>
        <li><code>kev-lang</code>: the chosen language on /links</li>
        <li><code>kev-soft-reload</code> (session storage, /links): the page color for the transition when switching language, deleted right after the reload</li>
      </ul>
      <p>
        An entry is only created when you change the setting. It is needed
        so the site follows your choice on your next visit (§ 165 (3) TKG
        2021, Austrian Telecommunications Act: strictly necessary for the
        service you asked for). You can delete it at any time by clearing
        this site's data in your browser. Without a stored choice the
        language follows your browser's language setting; that is only
        read inside your browser, not transmitted.
      </p>

      <h2>Contact by email</h2>
      <p>
        If you write to me through the email link, your own mail program
        opens; the site itself has no form. I process your details to
        answer your request. The legal basis is Art. 6(1)(f) GDPR, or
        Art. 6(1)(b) GDPR when it is about a job or a project. My mailbox
        is hosted by Google (Gmail, Google Ireland Limited, Gordon House,
        Barrow Street, Dublin 4, Ireland), so Google processes emails to me
        as well. I delete messages once they're no longer needed and no
        retention obligation applies.
      </p>

      <h2>Links to other sites</h2>
      <p>
        The pages link to GitHub and to my other sites. Only when you click
        such a link do you leave this site; the target's operator then gets
        your IP address and usually the page you came from. Their privacy
        policy applies, for GitHub:
        ${ext("https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement", "GitHub General Privacy Statement")}.
      </p>

      <h2>Images and AI</h2>
      <p>
        How the pictures and clips on these pages were made, including
        which ones an AI image model helped with, is on
        <a href="/herkunft">How this was made</a>. Viewing them sends no
        data to any AI provider.
      </p>

      <h2>Your rights</h2>
      <p>
        You have the right of access, rectification, erasure, restriction
        of processing, data portability and objection (Art. 15 to 21 GDPR).
        Write to me at ${MAIL}. There is no automated decision-making and
        no profiling.
      </p>
      <p>
        You can also lodge a complaint with the supervisory
        authority:<br />
        <strong>Österreichische Datenschutzbehörde</strong> (Austrian Data
        Protection Authority), Barichgasse 40–42, 1030 Wien, ${DSB}
      </p>
    `,
};

// the Impressum's copyright line, plus where the pictures come from
const COPYRIGHT: Record<Lang, [RegExp, string]> = {
  de: [/soweit nicht anders gekennzeichnet\./, `soweit nicht anders gekennzeichnet. Wie die Bilder entstanden sind, auch mit welcher KI-Hilfe, steht unter <a href="/herkunft">Herkunft</a>.`],
  en: [/unless stated\s+otherwise\./, `unless stated otherwise. How the pictures were made, including any AI help, is on <a href="/herkunft">How this was made</a>.`],
};

function impressum(lang: Lang): string {
  const [from, to] = COPYRIGHT[lang];
  const html = IMPRESSUM[lang].html;
  if (!from.test(html)) throw new Error(`legal: Impressum copyright line not found (${lang})`);
  return html.replace(from, () => to);
}

export const kevMeTexts = (doc: Doc, lang: Lang): string =>
  doc === "IMPRESSUM" ? impressum(lang) : doc === "DATENSCHUTZ" ? DATENSCHUTZ[lang] : herkunftHtml(lang);
