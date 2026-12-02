#!/usr/bin/env node
// When I commit: every own commit in every git repo under ~/dev, counted per
// hour of the day (Vienna time) → data/git/hours.json, shown in the contact
// section (pages/me/contact.ts). Run by hand: `node tools/commit-hours.mjs`;
// the build only reads the JSON (Vercel has none of these repos).
//
// Same rules as data/journey/history.json (kev.dev, scripts/build-journey.mjs):
// own = my author email, author not Claude / Anthropic / dependabot; no
// merges; commits Claude co-wrote count as mine. A commit that is in several
// clones (forks, copies) counts once (by hash). The time is the author date:
// when I made the commit, not when a rebase moved it.
//
// Only the counts leave this script: no repo names, hashes or messages.
import { execFileSync } from "node:child_process";
import { readdirSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const OWN = "kevin.schaberl.work@gmail.com";
const DEV = join(homedir(), "dev");
const OUT = resolve(dirname(fileURLToPath(import.meta.url)), "../data/git/hours.json");

const hourIn = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Vienna", hour: "2-digit", hourCycle: "h23" });
const hours = Array(24).fill(0);
const seen = new Set();
let repos = 0;

for (const name of readdirSync(DEV)) {
  const cwd = join(DEV, name);
  if (!existsSync(join(cwd, ".git"))) continue;
  let out = "";
  try { out = execFileSync("git", ["log", "--all", "--no-merges", "--format=%H%x1f%ae%x1f%an%x1f%aI"], { cwd, encoding: "utf8", maxBuffer: 1 << 28 }); }
  catch { continue; } // an empty repo has no log
  let mine = 0;
  for (const line of out.split("\n")) {
    const [hash, email, who, iso] = line.split("\x1f");
    if (!iso || email.toLowerCase() !== OWN || /claude|anthropic|dependabot/i.test(who) || seen.has(hash)) continue;
    seen.add(hash);
    hours[Number(hourIn.format(new Date(iso)))]++;
    mine++;
  }
  if (mine) repos++;
}

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify({
  stand: new Date().toISOString().slice(0, 10),
  hinweis: "erzeugt von tools/commit-hours.mjs (lokal); eigene Commits aller Repos unter ~/dev, ohne Merges, Autor Claude/dependabot nicht gezählt, per Hash einmal; Stunde der Autor-Zeit in Wien",
  repos,
  commits: seen.size,
  hours,
}, null, 2) + "\n");
console.log(`${seen.size} commits from ${repos} repos → ${OUT}`);
