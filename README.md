# kev-me

Die neue persönliche Seite von Kevin Schaberl: ein einziger Scroll-Ablauf über mich (Hero, Szenen, Journey, Projekte, Warum, Kontakt) im Manga-Look, in Vite + TypeScript ohne Frontend-Framework.

Live: https://kev-me.vercel.app/me

| Route | Was |
|---|---|
| `/me` | die Seite selbst (`/` leitet hierher weiter) |
| `/mockup` | dieselbe Seite mit einem lebendigen SVG-Hintergrund, zum Vergleichen |
| `/links` | "More stuff": die anderen Seiten als Sternbild um `/me`, je mit "Was es ist" und "Warum es so ist" |
| `/impressum`, `/datenschutz` | statische Rechtsseiten, DE/EN |
| `/herkunft` | "How this was made": wie jedes Bild und jeder Clip entstanden ist (wie viel KI: keine, nur Filter, KI-angepasst, komplett KI; und warum) und wo KI beim Code und Text geholfen hat, DE/EN |

## Die Idee

`/me` ist als Nachfolger der bisherigen Startseiten gebaut ("lives at /me until it replaces the start page", `pages/me/index.html`); die älteren Fassungen bleiben auf eigenen Adressen online (siehe Herkunft). Der Kopfkommentar von `pages/me/main.ts` nennt sie "the new kev.dev: a one-page scroll about me".

Die Seite erzählt in sechs Abschnitten, jeder mit einem Kanji als Überschrift-Kicker: 我 (ich), 遊 "Das bin ich" (Zeichnungen und Clips statt Text), 道 "Journey", 作 "Projekte", 学 "Warum ich baue", dann Kontakt. Der rote Faden steht in der Journey selbst:

> Ich lerne. Ich baue, um zu verstehen. Ich baue, weil ich es liebe.

und im Abschnitt "Warum ich baue":

> Ich liebe es, wenn Entscheidungen aufeinander aufbauen und trotzdem zusammenpassen müssen. […] Und ich hole 100 ms raus, obwohl's keiner merkt, oder breche nach einer Pause mein eigenes System und mache es besser.

Die Projekte haben deshalb zwei Ebenen: vorne das Manga-Panel (was es ist, was genervt hat), per Röntgen-Schalter dahinter die Technik (Architektur-Graph, Entscheidungen "A vs. B → gewählt, weil …", belegte Zahlen). Zahlen erscheinen nur, wenn sie belegt sind (`pages/me/numbers.ts`).

`/links` beschreibt laut eigener Meta-Beschreibung die weiteren Seiten: "was sie sind und warum sie so sind".

Der `git log` zeigt den Weg: `/me` entstand Ende November 2026 im kev.dev-Monorepo (Manga-Seite, statisches Markup, i18n DE/EN, Journey als Panels), wurde dann zum Journey-Tree, bekam Röntgen-Ebene, Architektur-Graphen und einen Performance-Umbau ("Desktop Lighthouse 0,64 → ~1,0 – Rauch im Worker ohne three.js").

## Die Technik dahinter

**Stack:** Vite 8, TypeScript, kein Framework. Laufzeit-Abhängigkeiten: `gsap` (ScrollTrigger), `lenis` (Smooth Scroll) und drei Fontsource-Schriften. Hintergrund in rohem WebGL2, gezeichnete Bilder als CSS-Masken.

**Seiten ohne Router.** Jede Route ist ein eigener Rollup-Eintrag. Eine `PAGES`-Tabelle in `vite.config.ts` steuert Eingänge, Dev-/Preview-Routing (`site-routes`) und das Plugin `page-urls`, das `dist/pages/<ordner>/index.html` nach `dist/<name>.html` verschiebt. Auf Vercel erledigt `cleanUrls` den Rest (`vercel.json`).

**Statisches Markup zuerst.** Alle Abschnitte und Texte stehen in `pages/me/index.html`; die Module in `pages/me/` hängen nur Verhalten an und füllen Generiertes. Ohne JS bleibt alles lesbar (Röntgen-Ebene sichtbar, Journey als Liste, Reveal versteckt nichts).

**Ein Scroll-Takt.** Lenis wird über `gsap.ticker` getickt, ScrollTrigger hört auf Lenis (`pages/me/fx.ts`), also keine zwei konkurrierenden rAF-Schleifen. GSAP, ScrollTrigger und Lenis sind ein eigener Chunk, den `main.ts` erst nach dem Aufbau der Seite lädt; die Effekte selbst bleiben bei ihren Abschnitten (`heroFx`, `scenesFx`, …).

**LITE auf Handys.** Ein Inline-Skript im `<head>` setzt `html.lite` vor dem ersten Paint (schmal ≤ 900 px oder Touch ohne Hover; `?lite`/`?full` erzwingen es, `pages/me/lite.ts`). Dieselbe Seite, nur billiger zu zeichnen (`pages/me/lite.css`): natives Scrollen, GSAP wird gar nicht geladen (Auftritte per `reveal.ts` + CSS, das Wegdrehen des Heros als scroll-getriebene CSS-Animation), Hologramme ohne Scanline-Animation und Flackern, halb so viele Extrusions-Ebenen, kein Header-Blur, der Shader erst nach dem Laden und mit 20 fps. Abschnitte unter dem Hero werden erst nahe am Bildschirm ausgelegt (`content-visibility: auto`); damit Anker trotzdem genau landen, zielen sie per eigenem Homing jeden Frame neu (`homeTo()` in `pages/me/scroll.ts`).

**Shader im Worker.** Der Hintergrund (`pages/me/smoke.ts`, `smoke-gl.ts`) ist ein Fullscreen-Shader in WebGL2 auf einem `OffscreenCanvas` in `smoke-worker.ts`, damit er nie den Main-Thread blockiert. Wo `transferControlToOffscreen` fehlt, läuft derselbe Code auf der Seite. Der Chunk wird nach dem Rest nachgeladen.

**Vier Farbwelten.** `pages/me/tokens.css` definiert gift, welle, blood, paper über `data-look`, mit WCAG-Kontrasttabelle im Kopf. Ein Inline-Skript im `<head>` setzt die gespeicherte Wahl vor dem ersten Paint (`look.ts` liefert den Schalter).

**Kanji-Hologramme.** 我 als extrudiertes Hologramm in reinem CSS-3D (`holo.css`, `holo-markup.ts`). Das Plugin `holo-markup` schreibt es schon beim Build ins HTML, damit der größte Paint nicht auf JS wartet.

**Journey-Tree** (`pages/me/journey-tree/`). Daten aus `data/journey/history.json`, beim Build bereinigt (`sanitize()`) und als `virtual:journey` geladen. Eigenes Layout ohne Bibliothek: ab 700 px ein Strukturbaum mit Kontur-Packing (`layout-desktop.ts`), darunter ein Graph im Stil von `git log --graph` (`layout-mobile.ts`). Wachsen per CSS; beim Umschalten (+/−, Commits aufklappen) gleitet der Baum per FLIP mit der Web Animations API an seinen neuen Platz, umgeleitete Kanten biegen sich mit, und die neuen Teile zeichnen sich danach Reihe für Reihe hinein wie beim ersten Wachsen (`grow.ts`).

**Szenen-Panels ohne Filter** (`scenes.ts`, `scenes.css`). Die Tintenlinie entlang des schrägen Schnitts (beim schrägen Einschub dazu Papierrand und Akzentschatten) ist ein SVG-Polygon hinter dem Bild, auf Handys eine `box-shadow`. Früher war es eine Kette von `drop-shadow`-Filtern, die der Browser bei jedem Bild der laufenden Clips und bei jedem Schritt des Einflugs neu rechnete; Scrollen an den Clips vorbei ruckelte (Frame-Median headless 150 → 50 ms).

**Röntgen-Ebene** (`xray.ts`, `graph.ts`, `graphs.ts`). Ein Schalter kippt eine Klasse; die Architektur-Graphen kommen als JSON aus `data/graphs/` (aus dem Code der Projekte extrahiert), Renderer und Daten sind Lazy-Chunks. Jeder Graph zeichnet sich beim ersten Sehen einmal hinein wie der Journey-Tree (CSS-Transitions, gestartet von `reveal.ts`; Kanten öffnen sich per `clip-path`-Fenster, weil `non-scaling-stroke` Strich-Dashes in Bildschirmpixeln legt).

**i18n DE/EN ohne Reload** (`pages/me/i18n/`), über `data-i18n`-Attribute; auch von `pages/legal/legal.ts` genutzt.

**Build-Plugins** in `vite.config.ts`:
- `mockup-markup`: `/mockup` bekommt Header, Abschnitte und Footer aus `pages/me/index.html` (eine Kopie der Texte).
- `img-srcset`: jedes `<img>`, dessen Datei in `public/` kleinere Kopien hat (`tools/img-variants.sh`), bekommt `srcset` (bzw. `data-srcset` in geschlossenen Galerie-Tabs) und `sizes="auto, …"`.
- `journey-tree`: virtuelles Modul plus Baum als verschachtelte Liste im HTML.
- `me-font-faces`: wirft alle `@font-face`-Blöcke von Dela Gothic One und Noto Sans JP heraus, deren `unicode-range` kein Zeichen aus den eigenen Quellen trifft (spart ~200 KB render-blockierendes CSS).
- `git-log`: die letzten 10 Commits dieses Repos, zur Build-Zeit gelesen, im Kontaktbereich.
- `legal-markup`: Impressum, Datenschutz und Herkunft aus `src/legal/kev-me-legal.ts` in beiden Sprachen ins HTML (das Impressum aus `legal-content.ts`, die Herkunft-Karten aus `src/provenance/inventory.ts`).
- `provenance`: `virtual:provenance`, nur id → KI-Stufe der Bilder mit Hinweis, für die kleinen `[Filter]`/`[KI-angepasst]`/`[KI]`-Links in den Bildunterschriften (`pages/me/prov.ts`).
- `assetsInlineLimit`: Schriften nie als Base64 ins CSS.

**Medienschutz** (`pages/me/protect.ts`): kein Kontextmenü, kein Drag, kein Long-Press auf Bildern. Laut Kommentar nur eine Hürde, kein Schutz.

**Asset-Pipeline** (`tools/`, nicht Teil des Builds): `assets.sh` baut alle gestylten Bilder aus Originalen in `assets/raw/` (gitignored) neu. `stylize.sh` macht aus Fotos Tusche- und Raster-Masken, die per CSS je Farbwelt eingefärbt werden; `inkify.py` (XDoG-Linien + Schraffur) als handgezeichnetere Variante; `cutout.mjs` schneidet Personen mit MediaPipe lokal im Headless-Browser frei; `great-wave.py` entfernt den Himmel aus Hokusais "Großer Welle". `img-variants.sh` legt neben jeden Screenshot in `public/projects` und `public/lab` kleinere Kopien (`<name>-<breite>w.webp`); das Build-Plugin `img-srcset` (`vite.config.ts`) macht daraus `srcset`/`sizes`, der Bildbetrachter öffnet weiter das Original.

Kein `api/`, keine Server-Funktionen, keine Requests an Dritte beim Laden.

**Herkunft der Bilder** (`src/provenance/inventory.ts`): eine Liste aller Bilder und Clips mit KI-Anteil (`none`, `filter`, `partial`, `full`, dazu fremde und noch nicht eingeordnete), was gemacht wurde und warum. Daraus entstehen die Karten auf `/herkunft` und die kleinen Hinweise in den Bildunterschriften auf `/me` (plus derselbe Satz im Alt-Text), ohne Wasserzeichen auf dem Bild. In `scenes.ts` verweist ein Bild per `prov:` auf seine Zeile. Neues Bild: eine Zeile in `inventory.ts`.

## Pros / Cons

Pros:
- Wenig Abhängigkeiten: zur Laufzeit nur GSAP, Lenis und Schriften. Der Hauptchunk von `/me` ist 94 KB (29 KB gzip), GSAP + ScrollTrigger + Lenis kommen als Lazy-Chunks nach (~131 KB, ~50 KB gzip; unter LITE gar nicht), Stylesheets von `/me` ~83 KB (~18 KB gzip) laut `npm run build`.
- Lesbar ohne JS: Texte, Journey-Liste und Rechtstexte stehen im ausgelieferten HTML.
- First Paint bewusst geschützt: Hologramm im HTML, Font-Preloads, getrimmte `@font-face`-Liste, Shader im Worker und als nachgeladener Chunk.
- Belegte Zahlen statt Behauptungen: `numbers.ts` zeigt live nur Werte mit Status "belegt", die Graphen stammen aus dem Code.
- Kein Router, keine Server-Logik: jede Route ist eine statische Datei, Deploy ist ein `vite build`.

Cons:
- `FORCE_MOTION = true` (`pages/me/motion.ts`) ignoriert für alle Besucher die OS-Einstellung "Bewegung reduzieren". Bewusste Entscheidung, aber nicht barrierefrei.
- Keine Tests, kein Smoke-Check, keine CI. `npm run build` (Typecheck + Build) ist die einzige Prüfung.
- Keine Security-Header oder CSP in `vercel.json`. Die Inline-Skripte im `<head>` müssten dafür per Hash erlaubt oder ausgelagert werden.
- Viel Handarbeit: eigener Graph-Renderer, eigenes Baum-Layout, eigene i18n, neun Vite-Plugins. Mehr Code zu pflegen als mit einer Bibliothek.
- Zwei i18n-Varianten: `/links` nutzt noch die ältere Reload-Variante aus `src/i18n/` (vier Sprachen, eigener 62-KB-Chunk).
- Fragile Stellen im Build: die Font-Preloads finden Dateien per Regex auf gehashte Namen, und `me-font-faces` scannt `data/graphs/` nicht (ein Kanji dort fiele still auf eine Ersatzschrift). `dist/` ist 24 MB groß, davon ~11 MB Schrift-Subsets, von denen eine Seite nur wenige lädt.

## Lokal starten

```sh
npm install
npm run dev       # Vite-Dev-Server, / leitet auf /me
npm run build     # tsc (nur Typecheck) + vite build nach dist/
npm run preview   # dist/ mit denselben Routen ausliefern
```

Die Skripte in `tools/` brauchen eigene Werkzeuge (ImageMagick 6, Node + Playwright, Python mit numpy/Pillow) und die Originalfotos in `assets/raw/`, die nicht im Repo liegen.

## Herkunft

Am 2026-12-02 mit erhaltener History aus dem Monorepo [Saos-EBB/kev.dev](https://github.com/Saos-EBB/kev.dev) (archiviert) herausgelöst, `tools/` danach ebenfalls mit History nachgezogen.

Verwandte Repos:

| Repo | Live | Was |
|---|---|---|
| [kev-less](https://github.com/Saos-EBB/kev-less) | https://kev-less.vercel.app | lessAdhd, das ruhigere Portfolio |
| [kev-active](https://github.com/Saos-EBB/kev-active) | https://kev-active.vercel.app | adhdActivated, die bisherige Startseite |
| [kev-ct](https://github.com/Saos-EBB/kev-ct) | https://kev-ct.vercel.app | das Portfolio als Kopf-CT |
| [kev-adhdlab](https://github.com/Saos-EBB/kev-adhdlab) | https://kev-adhdlab-saos.vercel.app | Labor-Kopie der Startseite |
| [kev-legacy](https://github.com/Saos-EBB/kev-legacy) | https://kev-legacy-saos.vercel.app | ältere Versionen |
| [YourBrand](https://github.com/Saos-EBB/YourBrand) (`concept-page`) | https://yourbrand-concept.vercel.app | YourBrand-Konzeptseite |

Die alte Adresse kev-dev-gamma.vercel.app leitet auf die neuen Deploys weiter.

## Lizenz

Alle Rechte vorbehalten, siehe [`LICENSE`](LICENSE): Lesen und lokal Ausführen zur Beurteilung ist erlaubt, alles Weitere nur mit schriftlicher Erlaubnis. Fremde Bestandteile (Bibliotheken, Schriften, Hokusais "Große Welle") stehen unter ihren eigenen Lizenzen, aufgelistet in [`NOTICE.md`](NOTICE.md).
