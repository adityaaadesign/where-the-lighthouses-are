/**
 * Fetches the two Indian Type Foundry faces the site uses, from Fontshare.
 *
 * Their licence (https://www.fontshare.com/licenses/itf-ffl) allows self-hosting
 * on your own site but not passing the files on, and it names repositories. So
 * they are gitignored, and whoever builds the site gets their own copy here.
 * Runs before `npm run dev` and `npm run build`; does nothing once the files
 * are in place.
 *
 * The hashes pin the exact files the type was chosen with.
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = join(dirname(fileURLToPath(import.meta.url)), "../src/app/fonts");
const CDN = "https://cdn.fontshare.com/wf";

const FONTS = [
  {
    file: "clash-display-500.woff2",
    url: `${CDN}/2GQIT54GKQY3JRFTSHS4ARTRNRQISSAA/3CIP5EBHRRHE5FVQU3VFROPUERNDSTDF/JTSL5QESUXATU47LCPUNHZQBDDIWDOSW.woff2`,
    sha256: "6de911fc824613ef7325c617b359262bedba2dd6499e7e93794fc9414ca24960",
  },
  {
    file: "gambetta-400-italic.woff2",
    url: `${CDN}/ITJUM5VVHQ7UW5EENVHV4QTRJFMNJPQT/KI4FEPIIYE3LPFVXSBL2RIVU6YIZOCWI/Z2AWFZWVPYXOZJYIQOV77P3V5Z2O33AT.woff2`,
    sha256: "64846263db46339d9ca49fbd1393ff8adeff14de66bdf40bad39fdeca081dda3",
  },
];

const hash = (data) => createHash("sha256").update(data).digest("hex");

async function get({ file, url, sha256 }) {
  const path = join(DIR, file);
  const existing = await readFile(path).catch(() => null);
  if (existing && hash(existing) === sha256) return;

  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`${file}: Fontshare answered ${response.status}`);
  const data = Buffer.from(await response.arrayBuffer());
  if (hash(data) !== sha256) {
    throw new Error(`${file}: Fontshare is serving a different file from the one this site was built with`);
  }
  await writeFile(path, data);
  console.log(`Fetched ${file} from Fontshare`);
}

try {
  await mkdir(DIR, { recursive: true });
  await Promise.all(FONTS.map(get));
} catch (error) {
  console.error(`Could not fetch the fonts. ${error.message}.`);
  console.error(
    "Check your connection and run `node scripts/get-fonts.mjs` again. If it still fails, " +
      "download Clash Display (Medium) and Gambetta (Italic) from https://www.fontshare.com " +
      "and save the woff2 files in src/app/fonts under the names above.",
  );
  process.exit(1);
}
