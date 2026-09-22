/**
 * Generates the whole sound language.
 *
 *   node scripts/make-sounds.mjs
 *
 * Pixabay has no audio API and hand-picked library clips are a licensing and
 * taste lottery, so every cue on this site is synthesised from first principles
 * and committed as a file. That keeps them ours, keeps them tiny, and — more
 * than either — keeps them *related*: twenty-seven cues that have to sound like
 * one instrument cannot be assembled from twenty-seven separate downloads.
 *
 * The recipes themselves live in `src/lib/audio/recipes.ts`, because the
 * development-only sound lab renders the same ones live in the browser. Node
 * runs that file directly (type stripping), so there is one copy of the sound
 * design and this script only writes it to disk.
 */

import { writeFileSync, mkdirSync } from "node:fs";
import { RECIPES, render, wav } from "../src/lib/audio/recipes.ts";

const OUT = "public/audio";

let total = 0;
for (const name of Object.keys(RECIPES)) {
  const path = `${OUT}/${name}.wav`;
  mkdirSync(path.slice(0, path.lastIndexOf("/")), { recursive: true });
  const buf = wav(render(name));
  writeFileSync(path, buf);
  total += buf.length;
  console.log(`  ${name}.wav`.padEnd(30), `${(buf.length / 1024).toFixed(1)} KB`);
}
console.log(
  `\n  ${Object.keys(RECIPES).length} cues, ${(total / 1024).toFixed(1)} KB total\n`
);
