// Runs automatically after `npm run build` (see "postbuild" in package.json).
//
// Next.js 16.4 static export bug on Windows: the router's prefetch files are meant to be
// written as flat names such as  out/shop/__next.shop.__PAGE__.txt  but on Windows the
// path separator is "\" so they land in nested folders  out/shop/__next.shop/__PAGE__.txt
// and the browser gets 404s while prefetching. This flattens them to the expected names.
// On macOS/Linux builds there is nothing to fix and the script does nothing.
import { readdirSync, renameSync, rmSync, statSync, existsSync } from "node:fs";
import { join, relative, sep } from "node:path";

const OUT = join(process.cwd(), "out");
if (!existsSync(OUT)) process.exit(0);

let moved = 0;

function filesUnder(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? filesUnder(p) : [p];
  });
}

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (!statSync(p).isDirectory()) continue;
    if (name.startsWith("__next.")) {
      for (const file of filesUnder(p)) {
        const flat = `${name}.${relative(p, file).split(sep).join(".")}`;
        renameSync(file, join(dir, flat));
        moved++;
      }
      rmSync(p, { recursive: true, force: true });
    } else if (name !== "_next") {
      walk(p);
    }
  }
}

walk(OUT);
if (moved) console.log(`fix-export-segments: flattened ${moved} prefetch files`);
