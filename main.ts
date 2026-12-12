// LANTERNFOX hand-in program: copies game/ and screenshots/ to the output
// directory and writes dossier.json with the kit library, byte for byte.
// Runs twice in the grader sandbox; both runs must write identical bytes,
// so the copy is sorted and nothing here reads a clock or a random source.
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function copyTreeSorted(sourceName) {
  const source = join(repoRoot, sourceName);
  const target = join(outputDir, sourceName);
  if (!existsSync(source)) {
    throw new Error("missing " + sourceName + "/ in the repository");
  }
  const entries = readdirSync(source, { recursive: true }).sort();
  mkdirSync(target, { recursive: true });
  for (const entry of entries) {
    const from = join(source, String(entry));
    const to = join(target, String(entry));
    if (statSync(from).isDirectory()) {
      mkdirSync(to, { recursive: true });
    } else {
      mkdirSync(dirname(to), { recursive: true });
      copyFileSync(from, to);
    }
  }
}

function main() {
  mkdirSync(outputDir, { recursive: true });
  for (const stale of ["game", "screenshots", "dossier.json"]) {
    rmSync(join(outputDir, stale), { recursive: true, force: true });
  }
  copyTreeSorted("game");
  copyTreeSorted("screenshots");
  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(outputDir, "dossier.json"), dossier);
  console.log("LANTERNFOX dossier written: " + dossier.length + " bytes");
}

main();
