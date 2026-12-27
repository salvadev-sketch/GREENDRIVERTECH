// Lists placeholders still on public pages, e.g. [OPENING HOURS]. Run before every deploy.
// `node scripts/check-placeholders.mjs` prints them and exits 1 if any are left (use --warn to always exit 0).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const roots = ["client/src", "server/src", "shared"];
const re = /\[[A-Z][A-Z0-9 :,'.\-]{2,}\]/g; // [OPENING HOURS], [VISION: to be written...] has lowercase, matched below
const re2 = /\[(VISION|MISSION):[^\]]*\]/g;
const found = new Map();

const walk = (dir) => {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (f === "node_modules" || f === "dist") continue;
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(f) && !/\.test\./.test(f)) {
      readFileSync(p, "utf8").split("\n").forEach((line, i) => {
        for (const m of [...line.matchAll(re), ...line.matchAll(re2)]) {
          if (/\[[A-Z]+\]\s*[:=\]]/.test(m[0])) continue;
          const k = m[0].replace(/:.*\]/, "]");
          (found.get(k) ?? found.set(k, []).get(k)).push(`${p}:${i + 1}`);
        }
      });
    }
  }
};
roots.forEach(walk);

if (found.size === 0) console.log("No placeholders left.");
else {
  for (const [k, where] of [...found].sort()) console.log(`${k.padEnd(28)} ${where.length}x  e.g. ${where[0]}`);
  console.log(`\n${found.size} placeholder(s) left. Fill them in (or set the env values) before going public.`);
  if (!process.argv.includes("--warn")) process.exit(1);
}
