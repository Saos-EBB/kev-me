// The legal pages of kev-me (/impressum, /datenschutz, /herkunft), DE and EN.
// The Impressum comes from legal-content.ts (it came along with the History,
// with ru/ja for the older pages) plus a pointer to /herkunft. The privacy policy is written here for
// what these pages actually do (Stand Dezember 2026), checked against the
// code: legal-content.ts still describes the old kev.dev with its music
// player, Java runner and face tool, none of which is on kev-me.
// Only what the repo shows is stated: nothing about Vercel's log retention or
// dashboard settings, which can't be checked from here.
import { IMPRESSUM } from "./legal-content";
import { herkunftHtml } from "../provenance/page";

type Lang = "de" | "en";
export type Doc = "IMPRESSUM" | "DATENSCHUTZ" | "HERKUNFT";

const MAIL = `<a href="mailto:kevin.schaberl.work@gmail.com">kevin.schaberl.work@gmail.com</a>`;
const DSB = `<a href="https://www.dsb.gv.at" target="_blank" rel="noopener noreferrer">dsb.gv.at</a>`;
const ARROW = `<svg class="nosale-arrow" viewBox="0 0 54 54" aria-hidden="true"><path d="M4 27h38M30 13l14 14-14 14" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ext = (href: string, text: string) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${text}</a>`;
const VERCEL = ext("https://vercel.com/legal/privacy-policy", "vercel.com/legal/privacy-policy");
const GOOGLE = ext("https://policies.google.com/privacy", "policies.google.com/privacy");
const GITHUB = ext("https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement", "GitHub General Privacy Statement");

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
        /herkunft, /impressum und /datenschutz. Meine anderen Seiten, die unter
        eigenen Adressen laufen (etwa kev-less, kev-active, kev-ct oder
        kev-legacy), beschreibt diese Erklärung nicht.
      </p>

      <h2>Kurz gesagt</h2>
      <p>
        Keine Cookies. Die Seiten binden keine Analyse-, Statistik- oder
        Trackingwerkzeuge ein, auch nicht die von Vercel. Keine Karten,
        keine Schriften von Google. Schriften, Bilder, Videos, Skripte und
        der Lebenslauf (PDF) werden vom selben Hoster ausgeliefert wie die
        Seite. Beim Besuch geht deshalb keine Anfrage an einen anderen
        Anbieter als den Hoster. Einzige Ausnahme: Musik von YouTube, aber
        nur, wenn Sie sie selbst starten und vorher zustimmen (siehe unten).
      </p>

      <h2>Hosting und Serverprotokolle</h2>
      <p>
        Die Seiten werden von <strong>Vercel Inc.</strong> (USA)
        gehostet und ausgeliefert. Bei jedem Aufruf verarbeitet Vercel
        technische Zugriffsdaten, etwa IP-Adresse, Zeitpunkt, aufgerufene
        Adresse und Browserkennung, in Serverprotokollen. Ohne diese Daten
        kann keine Seite ausgeliefert werden. Vercel verarbeitet sie als
        mein Auftragsverarbeiter (Art. 28 DSGVO). Rechtsgrundlage ist mein
        berechtigtes Interesse an einer sicheren, funktionierenden
        Auslieferung (Art. 6 Abs. 1 lit. f DSGVO).
      </p>
      <p>
        <strong>Übermittlung in die USA:</strong> Vercel sitzt in den USA,
        die Daten können also in ein Drittland gehen. Laut Vercel ist das
        Unternehmen nach dem EU-US Data Privacy Framework zertifiziert und
        setzt ergänzend die Standardvertragsklauseln der EU-Kommission
        ein. Ein Zugriff US-amerikanischer Behörden lässt sich trotzdem
        nicht ganz ausschließen. Wie Vercel mit den Daten umgeht, auch wie
        lange es sie aufbewahrt, steht in Vercels Datenschutzerklärung:
        ${VERCEL}
      </p>

      <h2 data-anchor="youtube">Musik von YouTube (nur auf Ihren Wunsch)</h2>
      <p>
        In der Kontakt-Sektion von /me können Sie auf eine Stunde der
        Commit-Uhr tippen, um einen Song zu hören, den ich um diese Zeit
        höre. Erst wenn Sie danach im Hinweis „Abspielen“ wählen, lädt Ihr Browser
        einen YouTube-Player im erweiterten Datenschutzmodus
        (youtube-nocookie.com) von <strong>Google Ireland Limited</strong>,
        Gordon House, Barrow Street, Dublin 4, Irland. Vorher wird nichts
        von YouTube geladen. Google erhält dabei Ihre IP-Adresse, Browser-
        und Geräteinformationen und welches Video abgespielt wird; beim
        Abspielen kann YouTube Daten in Ihrem Browser speichern oder
        auslesen. Daten können an Google LLC in die USA übermittelt werden;
        laut Google ist das Unternehmen nach dem EU-US Data Privacy
        Framework zertifiziert.
      </p>
      <p>
        Rechtsgrundlage ist Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO,
        § 165 Abs. 3 TKG 2021). Ihr Browser merkt sich diese Wahl
        (<code>kev-yt-consent</code> im localStorage), damit der Hinweis
        nicht bei jedem Song erscheint. Sie können sie jederzeit mit Wirkung
        für die Zukunft widerrufen, hier oder durch Löschen der
        Website-Daten in Ihrem Browser; „Stopp“ beendet einen laufenden
        Song. Wie Google mit den Daten umgeht, steht in Googles
        Datenschutzerklärung: ${GOOGLE}
      </p>
      <p class="legal-consent">
        Einwilligung YouTube in diesem Browser: <b data-consent-state>nicht erteilt</b>
        <button type="button" data-consent-revoke disabled>Widerrufen</button>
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
        <li><code>kev-yt-consent</code>: Ihre Einwilligung zu YouTube (siehe oben)</li>
        <li><code>kev-me-xray</code>: ob der Röntgen-Schalter an ist</li>
        <li><code>kev-lang</code>: die gewählte Sprache auf /links</li>
        <li><code>kev-soft-reload</code> (Sitzungsspeicher, /links): die Seitenfarbe für den Übergang beim Sprachwechsel, wird gleich nach dem Neuladen gelöscht</li>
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
        Stelle oder einen Auftrag, Art. 6 Abs. 1 lit. b DSGVO. Meine
        Adresse ist eine Gmail-Adresse, E-Mails an mich verarbeitet daher
        auch Google. Ich lösche Nachrichten, sobald sie nicht mehr
        gebraucht werden und keine Aufbewahrungspflicht entgegensteht.
      </p>

      <h2>Links zu anderen Seiten</h2>
      <p>
        Die Seiten verlinken auf GitHub und auf meine anderen Seiten.
        Erst wenn Sie einen solchen Link anklicken, verlassen Sie diese
        Seite; der Betreiber des Ziels erhält dann Ihre IP-Adresse und
        meist die Information, von welcher Seite Sie kommen. Dafür gilt
        dessen Datenschutzerklärung, bei GitHub: ${GITHUB}.
      </p>

      <h2>Bilder und KI</h2>
      <p>
        Wie die Bilder und Clips auf diesen Seiten entstanden sind und
        wie viel KI jeweils drinsteckt, steht unter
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
        /impressum and /datenschutz. My other sites that run at their own addresses
        (such as kev-less, kev-active, kev-ct or kev-legacy) are not
        described here.
      </p>

      <h2>In short</h2>
      <p>
        No cookies. The pages include no analytics, statistics or tracking
        tools, not Vercel's either. No maps, no Google Fonts. Fonts,
        images, videos, scripts and the CV (PDF) are served by the same
        host as the site. So a visit sends no request to any provider other
        than the host. The one exception: music from YouTube, but only if
        you start it yourself and agree first (see below).
      </p>

      <h2>Hosting and server logs</h2>
      <p>
        The pages are hosted and delivered by <strong>Vercel Inc.</strong>
        (USA). On every request Vercel processes technical access data,
        such as IP address, time, requested address and browser
        identifier, in server logs. No page can be delivered without it.
        Vercel processes it as my processor (Art. 28 GDPR). The legal
        basis is my legitimate interest in secure, working delivery
        (Art. 6(1)(f) GDPR).
      </p>
      <p>
        <strong>Transfer to the USA:</strong> Vercel is based in the USA,
        so data may go to a third country. According to Vercel, the
        company is certified under the EU-US Data Privacy Framework and
        additionally uses the European Commission's standard contractual
        clauses. Access by US authorities still can't be ruled out
        completely. How Vercel handles the data, including how long it
        keeps it, is in Vercel's privacy policy: ${VERCEL}
      </p>

      <h2 data-anchor="youtube">Music from YouTube (only if you want it)</h2>
      <p>
        In the contact section of /me you can tap an hour of the commit
        clock to hear a song I listen to at that time. Only when you then
        choose "Play" in the notice does your browser load a YouTube player in
        privacy-enhanced mode (youtube-nocookie.com) from
        <strong>Google Ireland Limited</strong>, Gordon House, Barrow
        Street, Dublin 4, Ireland. Nothing is loaded from YouTube before
        that. Google receives your IP address, browser and device
        information and which video plays; while playing, YouTube may
        store or read data in your browser. Data may be transferred to
        Google LLC in the USA; according to Google, the company is
        certified under the EU-US Data Privacy Framework.
      </p>
      <p>
        The legal basis is your consent (Art. 6(1)(a) GDPR, § 165(3) TKG
        2021). Your browser remembers this choice
        (<code>kev-yt-consent</code> in local storage), so the notice
        doesn't appear for every song. You can withdraw it at any time with
        effect for the future, here or by clearing this site's data in your
        browser; "Stop" ends a song that is playing. How Google handles the
        data is in Google's privacy policy: ${GOOGLE}
      </p>
      <p class="legal-consent">
        YouTube consent in this browser: <b data-consent-state>not given</b>
        <button type="button" data-consent-revoke disabled>Withdraw</button>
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
        <li><code>kev-yt-consent</code>: your consent to YouTube (see above)</li>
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
        Art. 6(1)(b) GDPR when it is about a job or a project. My address
        is a Gmail address, so Google processes emails to me as well. I
        delete messages once they're no longer needed and no retention
        obligation applies.
      </p>

      <h2>Links to other sites</h2>
      <p>
        The pages link to GitHub and to my other sites. Only when you click
        such a link do you leave this site; the target's operator then gets
        your IP address and usually the page you came from. Their privacy
        policy applies, for GitHub: ${GITHUB}.
      </p>

      <h2>Images and AI</h2>
      <p>
        How the pictures and clips on these pages were made, and how much
        AI is in each, is on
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
  de: [/soweit nicht anders gekennzeichnet\./, `soweit nicht anders gekennzeichnet. Wie die Bilder entstanden sind und wie viel KI jeweils drinsteckt, steht unter <a href="/herkunft">Herkunft</a>.`],
  en: [/unless stated\s+otherwise\./, `unless stated otherwise. How the pictures were made, and how much AI is in each, is on <a href="/herkunft">How this was made</a>.`],
};

function impressum(lang: Lang): string {
  const [from, to] = COPYRIGHT[lang];
  const html = IMPRESSUM[lang].html;
  if (!from.test(html)) throw new Error(`legal: Impressum copyright line not found (${lang})`);
  return html.replace(from, () => to);
}

export const kevMeTexts = (doc: Doc, lang: Lang): string =>
  doc === "IMPRESSUM" ? impressum(lang) : doc === "DATENSCHUTZ" ? DATENSCHUTZ[lang] : herkunftHtml(lang);
