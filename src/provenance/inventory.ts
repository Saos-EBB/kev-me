// Where every picture and clip on these pages comes from: the one list
// behind /herkunft (the table, src/provenance/page.ts) and the small [KI]
// marks on /me (vite.config.ts "provenance" hands the pages only id → cat).
// Edit here; both follow. Pure data, no imports: vite.config.ts reads it.
//
// cat: 1-4 are the categories below; "ext" = not mine (public domain, a
// font); 0 = not sorted yet. confirmed: false until I've checked the row
// myself; /herkunft then says "vorläufig" next to it.
// basis: where the classification comes from (not shown on the page).

export type Cat = 0 | 1 | 2 | 3 | 4 | "ext";
type Text = { de: string; en: string };

export type Item = {
  /** anchor on /herkunft (#id) and the key the pages use (data-prov / prov:) */
  id: string;
  cat: Cat;
  confirmed: boolean;
  /** where it shows up */
  where: Text;
  /** what it shows */
  title: Text;
  /** what was done */
  how: Text;
  /** the files (repo paths), for the table and for me */
  files: string[];
  basis: string;
};

/** Categories that get the small mark next to the picture on /me. Add 2 to mark filters too. */
export const MARKED: Cat[] = [3, 4];

export const CATS: Record<Exclude<Cat, 0>, { name: Text; def: Text }> = {
  1: {
    name: { de: "Von mir", en: "By me" },
    def: {
      de: "Von mir gezeichnet, fotografiert oder als Screenshot meiner eigenen Software aufgenommen. Höchstens zugeschnitten und verkleinert.",
      en: "Drawn or photographed by me, or a screenshot of my own software. At most cropped and resized.",
    },
  },
  2: {
    name: { de: "Von mir + Filter", en: "By me + filter" },
    def: {
      de: "Mein Foto oder meine Zeichnung, mit eigenen Skripten in den Manga-Look gebracht (ImageMagick: Kanten und Rasterpunkte, tools/stylize.sh; XDoG-Linien und Schraffur, tools/inkify.py). Kein generatives Modell. Nur zum Freistellen läuft lokal ein Segmentierungsmodell (MediaPipe, tools/cutout.mjs), das nichts dazuerfindet.",
      en: "My photo or drawing, turned into the manga look with my own scripts (ImageMagick: edges and halftone dots, tools/stylize.sh; XDoG lines and hatching, tools/inkify.py). No generative model. Only cutting out people uses a local segmentation model (MediaPipe, tools/cutout.mjs), which adds nothing.",
    },
  },
  3: {
    name: { de: "KI-gestützt", en: "AI-assisted" },
    def: {
      de: "Ausgangsmaterial von mir (Foto oder Video). Ein generatives Bildmodell hat daraus eine Zeichnung gemacht, danach habe ich sie weiterbearbeitet (Graustufen, Zuschnitt, Teile verschoben, Gesicht meines Sohnes abgedeckt).",
      en: "My own starting material (photo or video). A generative image model made a drawing from it, then I reworked it (grayscale, cropping, moving parts, covering my son's face).",
    },
  },
  4: {
    name: { de: "KI-generiert", en: "AI-generated" },
    def: {
      de: "Von einem Bildmodell erzeugt, ohne Foto oder Zeichnung von mir als Vorlage.",
      en: "Made by an image model, without a photo or drawing of mine as the source.",
    },
  },
  ext: {
    name: { de: "Nicht von mir", en: "Not mine" },
    def: {
      de: "Fremdes Werk unter freier Lizenz, siehe NOTICE.md im Code.",
      en: "Someone else's work under a free license, see NOTICE.md in the code.",
    },
  },
};

const ME = { de: "/me, Abschnitt „Das bin ich“", en: "/me, section “This is me”" };
const DRAWN = (name: string, widths: string) => [`assets/styled/${name}-{${widths}}.{avif,webp}`, `assets/styled/${name}-tone.webp`];
const CLIP = (name: string) => [`assets/styled/${name}.{webm,mp4}`, `assets/styled/${name}-poster.webp`];

export const ITEMS: Item[] = [
  // --- "Das bin ich" (pages/me/scenes.ts) ---
  {
    id: "coden", cat: 3, confirmed: false, where: ME,
    title: { de: "Coden (Zeichnung)", en: "Coding (drawing)" },
    how: {
      de: "Ein Bildmodell hat aus einem Foto meines Zimmers ein Manga-Panel gezeichnet (nur meine Hände sind drin). Danach Graustufen und Tonwerte (ImageMagick), dazu eine Farbmaske für die Farbwelten.",
      en: "An image model drew a manga panel from a photo of my room (only my hands are in it). Then grayscale and levels (ImageMagick), plus a color mask for the colorways.",
    },
    files: DRAWN("coden-drawn", "600,720,900,1100,1536"),
    basis: "tools/assets.sh: \"drawn as a manga panel by an image model from a photo of my room\"",
  },
  {
    id: "spielen", cat: 3, confirmed: false, where: ME,
    title: { de: "Spielen: ich werfe meinen Sohn hoch (Zeichnung)", en: "Playing: me throwing my son up (drawing)" },
    how: {
      de: "Ein Bildmodell hat aus meinem Foto ein Manga-Panel gezeichnet. Ich habe meinen Sohn per Skript höher gesetzt (im Foto flog er höher), Graustufen und Farbmaske. Auf der Seite liegt das 息子-Siegel über seinem Gesicht.",
      en: "An image model drew a manga panel from my photo. I moved my son higher with a script (in the photo he flew higher), grayscale and color mask. On the page the 息子 seal covers his face.",
    },
    files: DRAWN("wurf-drawn", "600,720,900,1024"),
    basis: "tools/assets.sh: \"drawn as a manga panel by an image model from my photo\" + LIFT step; commit a554b8f",
  },
  {
    id: "kochen", cat: 3, confirmed: false, where: ME,
    title: { de: "Kochen (Zeichnung)", en: "Cooking (drawing)" },
    how: {
      de: "Von einem Bildmodell als Manga-Panel gezeichnet (nur meine Hände und Unterarme sind drin). Danach Graustufen, Tonwerte und Farbmaske.",
      en: "Drawn as a manga panel by an image model (only my hands and forearms are in it). Then grayscale, levels and color mask.",
    },
    files: DRAWN("kochen-drawn", "600,720,900,1100,1536"),
    basis: "tools/assets.sh: \"drawn as a manga panel by an image model\" (no source photo named: 3 or 4?)",
  },
  {
    id: "hund", cat: 3, confirmed: false, where: ME,
    title: { de: "Selfie mit meinem Sohn und dem Hund (Zeichnung)", en: "Selfie with my son and the dog (drawing)" },
    how: {
      de: "Ein Bildmodell (ChatGPT) hat aus meinem Foto gezeichnet. Das Gesicht meines Sohnes ging nur als leeres Feld hinaus. Danach das gemalte Karomuster entfernt, Graustufen und Farbmaske; auf der Seite liegt das 息子-Siegel über dem leeren Feld.",
      en: "An image model (ChatGPT) drew it from my photo. My son's face only went out as a blank square. Then I removed the painted checkerboard, grayscale and color mask; on the page the 息子 seal covers the blank square.",
    },
    files: DRAWN("selfie-hund", "600,720,900,1086"),
    basis: "tools/assets.sh: \"drawn by an image model (ChatGPT) from my photo\"; commit f18f470",
  },
  {
    id: "skate", cat: 3, confirmed: false, where: ME,
    title: { de: "Skate-Trick (Clip)", en: "Skate trick (clip)" },
    how: {
      de: "Ein Bildmodell hat aus meinem Video eine Manga-Bildfolge gezeichnet. Danach zugeschnitten, Graustufen, als Video statt GIF.",
      en: "An image model drew a manga frame sequence from my video. Then cropped, grayscale, as a video instead of a GIF.",
    },
    files: CLIP("skate-2"),
    basis: "tools/assets.sh: \"drawn as manga frame sequences by an image model from my videos\"",
  },
  {
    id: "quatsch", cat: 3, confirmed: false, where: ME,
    title: { de: "Quatsch mit meinem Sohn (Clip)", en: "Goofing around with my son (clip)" },
    how: {
      de: "Wie die Skate-Clips: aus meinem Video von einem Bildmodell als Manga-Bildfolge gezeichnet, zugeschnitten, Graustufen. Über dem Gesicht meines Sohnes liegt in jedem Bild eine gezeichnete Maske.",
      en: "Like the skate clips: drawn from my video as a manga frame sequence by an image model, cropped, grayscale. A drawn mask covers my son's face in every frame.",
    },
    files: CLIP("quatsch"),
    basis: "tools/assets.sh: \"same treatment\" as the skate clips; is the mask from the model or from me?",
  },
  {
    id: "noch", cat: 3, confirmed: false, where: ME,
    title: { de: "Noch ein Skate-Trick (Clip)", en: "One more skate trick (clip)" },
    how: {
      de: "Wie oben: aus meinem Video von einem Bildmodell als Manga-Bildfolge gezeichnet, zugeschnitten, Graustufen.",
      en: "As above: drawn from my video as a manga frame sequence by an image model, cropped, grayscale.",
    },
    files: CLIP("skate-1"),
    basis: "tools/assets.sh: \"drawn as manga frame sequences by an image model from my videos\"",
  },
  // --- /me, projects (index.html, panels.ts) ---
  {
    id: "tschobbo-maskottchen", cat: 0, confirmed: false,
    where: { de: "/me, Projekt TschoBBo", en: "/me, project TschoBBo" },
    title: { de: "TschoBBo, das Maskottchen", en: "TschoBBo, the mascot" },
    how: {
      de: "Das Maskottchen aus dem JoBBoT-README. Wie es entstanden ist, trage ich noch nach.",
      en: "The mascot from the JoBBoT README. How it was made is still to be filled in.",
    },
    files: ["public/projects/jobbot/tschobbo.webp"],
    basis: "unknown: commit c63ae8f only says \"Maskottchen\"",
  },
  {
    id: "screens-yourbrand", cat: 1, confirmed: false,
    where: { de: "/me, Projekte YourBrand und Baukasten", en: "/me, projects YourBrand and Baukasten" },
    title: { de: "Screenshots von YourBrand und seinen Mandanten", en: "Screenshots of YourBrand and its tenants" },
    how: { de: "Screenshots meiner eigenen App mit erfundenen Testdaten, verkleinert.", en: "Screenshots of my own app with made-up test data, resized." },
    files: ["public/projects/yourbrand/yourbrand/*.webp (9)", "public/projects/yourbrand/yourbrand/mobile/*.webp (9)", "public/projects/yourbrand/{campus-match,kiez,miteinander,underground}/01-dashboard.webp"],
    basis: "screenshots; avatars/profile photos in the test data: own, stock or generated?",
  },
  {
    id: "screens-tschobbo", cat: 1, confirmed: false,
    where: { de: "/me, Projekt TschoBBo", en: "/me, project TschoBBo" },
    title: { de: "Screenshots von TschoBBo", en: "Screenshots of TschoBBo" },
    how: { de: "Screenshots meiner eigenen App, verkleinert.", en: "Screenshots of my own app, resized." },
    files: ["public/projects/jobbot/{inbox,aussortiert,suche}.webp"],
    basis: "screenshots",
  },
  {
    id: "screens-agenttile", cat: 1, confirmed: false,
    where: { de: "/me, Projekt Agent Tile", en: "/me, project Agent Tile" },
    title: { de: "Screenshot von Agent Tile", en: "Screenshot of Agent Tile" },
    how: { de: "Screenshot aus dem öffentlichen README von claudeWindowsTile.", en: "Screenshot from the public README of claudeWindowsTile." },
    files: ["public/projects/agenttile/agent-tile.webp"],
    basis: "commit c63ae8f",
  },
  {
    id: "screens-userscripts", cat: 1, confirmed: false,
    where: { de: "/me, Projekt Userscripts", en: "/me, project Userscripts" },
    title: { de: "Screenshots von AniScript und YouTubeScript", en: "Screenshots of AniScript and YouTubeScript" },
    how: { de: "Screenshots meiner Scripts auf einer lokalen Test-Seite mit erfundenen Videos, ohne fremde Inhalte.", en: "Screenshots of my scripts on a local test page with made-up videos, no third-party content." },
    files: ["public/projects/userscripts/aniscript-*.webp (4)", "public/projects/userscripts/youtube-*.webp (3)"],
    basis: "commit c63ae8f; alt texts (\"Test-Seite mit erfundenen Videos\")",
  },
  {
    id: "screens-labs", cat: 1, confirmed: false,
    where: { de: "/me, Projekt Labs", en: "/me, project Labs" },
    title: { de: "Screenshots der Demo-Seiten aus kevdev-casual", en: "Screenshots of the kevdev-casual demo sites" },
    how: { de: "Screenshots meiner Demo-Seiten (erfundene Produkte und Betriebe), verkleinert.", en: "Screenshots of my demo sites (made-up products and businesses), resized." },
    files: ["public/lab/casual/{kern,halde,zirbn,schneiderei,parkett,supra}.webp"],
    basis: "screenshots; the product pictures inside those demo sites: own, generated?",
  },
  {
    id: "screens-kevdev", cat: 1, confirmed: false,
    where: { de: "/me, Projekt kev.dev", en: "/me, project kev.dev" },
    title: { de: "Screenshots meiner früheren Startseiten", en: "Screenshots of my earlier start pages" },
    how: { de: "Screenshots von lessAdhd und adhdActivated (Desktop und Handy) und ein Standbild des Tuch-Heros, verkleinert.", en: "Screenshots of lessAdhd and adhdActivated (desktop and phone) and a still of the cloth hero, resized." },
    files: ["public/projects/kevdev/*.webp (7)", "public/projects/kevdev/mobile/*.webp (7)", "public/lab/kevdev-scroll-poster.webp"],
    basis: "screenshots",
  },
  // --- /links ---
  {
    id: "screens-links", cat: 1, confirmed: false,
    where: { de: "/links", en: "/links" },
    title: { de: "Screenshots meiner anderen Seiten", en: "Screenshots of my other sites" },
    how: { de: "Screenshots der jeweiligen Live-Seiten, verkleinert.", en: "Screenshots of the live sites, resized." },
    files: ["public/more-stuff/{main,casual,ct,engineering,frost,intro,nothosted,shop}-*.webp (30)"],
    basis: "pages/links/links.ts: \"shots of the live pages\"; pictures inside those sites (e.g. the CT skull) not checked",
  },
  // --- not mine ---
  {
    id: "grosse-welle", cat: "ext", confirmed: true,
    where: { de: "/me, Hintergrund der Farbwelt „welle“", en: "/me, background of the “welle” colorway" },
    title: { de: "Hokusai, „Unter der Welle vor Kanagawa“", en: "Hokusai, “Under the Wave off Kanagawa”" },
    how: {
      de: "Gemeinfreier Scan des Metropolitan Museum of Art (CC0). Den Himmel hat ein Skript entfernt (tools/great-wave.py), sonst unverändert.",
      en: "Public domain scan by The Metropolitan Museum of Art (CC0). A script removed the sky (tools/great-wave.py), otherwise unchanged.",
    },
    files: ["assets/styled/great-wave-{1400,2400}.webp"],
    basis: "NOTICE.md",
  },
  {
    id: "favicon", cat: "ext", confirmed: true,
    where: { de: "Browser-Tab", en: "browser tab" },
    title: { de: "Favicon „kev“", en: "Favicon “kev”" },
    how: { de: "Die Buchstaben aus der Freeware-Schrift Don Graffiti, in SVG-Pfade umgewandelt.", en: "The letters from the freeware font Don Graffiti, converted to SVG paths." },
    files: ["public/favicon.svg", "public/apple-touch-icon.png"],
    basis: "NOTICE.md",
  },
];
