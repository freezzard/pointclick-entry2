// Lanterns of Tanjung Senja, entry 2 — hand-in program.
//
// The program carries the playable game and its screenshots into
// the grader output directory, then writes the dossier that the
// kit library builds from those exact files. It runs under Node 22
// with the standard library alone. It takes no network, no
// arguments, and no environment secrets.
//
// The output directory is /output inside the grader. Outside the
// grader the MAKEFUN_OUTPUT_DIR variable stands in for it, which
// is how the entry is checked on a developer machine before it is
// submitted. The repository root is the directory holding this
// file, found from the module URL so the program works from any
// working directory the grader starts it in.
//
// Two runs of this program write the same bytes. The copy is a
// plain recursive file copy in directory order and the dossier is
// a pure function of the files it reads. Nothing here reads the
// clock, the environment beyond the one output variable, or any
// file outside the repository and the output directory.
//
// The hand-in carries two trees, game/ and screenshots/, plus the
// dossier the library writes. The program reports what it copied,
// file by file, so a run that hands in the wrong tree says so in
// its own log instead of failing silently downstream.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

// The dossier caps this bounty binds the entry to. They mirror the
// gate in the competition rules: a text budget of 160 KiB, at most
// four screenshots of at most 256 KiB each, a game tree of at most
// 993 entries and 48 MiB, and paths of at most 1,000 UTF-8 bytes.
const SENJA_DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
} as const;

// The two trees the hand-in carries, named once so the copy and
// the dossier call agree on what was handed in.
const SENJA_HANDIN_TREES = ["game", "screenshots"] as const;

function senjaRepoRoot(): string {
  const here = fileURLToPath(import.meta.url);
  const root = dirname(here);
  return root;
}

function senjaOutputRoot(): string {
  const named = process.env.MAKEFUN_OUTPUT_DIR;
  const picked = named === undefined ? "/output" : named;
  const trimmed = picked.trim();
  const resolved = trimmed.length === 0 ? "/output" : trimmed;
  return resolved;
}

function senjaListFiles(dir: string, prefix: string): string[] {
  const found: string[] = [];
  const entries = readdirSync(dir, { withFileTypes: true });
  const sorted = entries.sort((a, b) => (a.name < b.name ? -1 : 1));
  for (const entry of sorted) {
    const rel = prefix === "" ? entry.name : prefix + "/" + entry.name;
    const full = join(dir, entry.name);
    const isDir = entry.isDirectory();
    const listed = isDir ? found.push(...senjaListFiles(full, rel)) : found.push(rel);
    void listed;
  }
  return found;
}

function senjaCopyTree(root: string, out: string, tree: string): number {
  const src = join(root, tree);
  const dest = join(out, tree);
  cpSync(src, dest, { recursive: true });
  const files = senjaListFiles(dest, "");
  for (const file of files) {
    const size = statSync(join(dest, file)).size;
    console.log("copied " + tree + "/" + file + " (" + size + " B)");
  }
  return files.length;
}

function senjaMain(): number {
  const root = senjaRepoRoot();
  const out = senjaOutputRoot();
  const missing = SENJA_HANDIN_TREES.filter((tree) => existsSync(join(root, tree)) === false);
  const absent = missing.length > 0;
  const failed = absent ? senjaFailMissing(missing) : 0;
  const ready = absent ? failed : senjaHandIn(root, out);
  return ready;
}

function senjaFailMissing(missing: readonly string[]): number {
  console.error("missing hand-in tree: " + missing.join(", "));
  return 1;
}

function senjaHandIn(root: string, out: string): number {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  let copied = 0;
  for (const tree of SENJA_HANDIN_TREES) {
    copied += senjaCopyTree(root, out, tree);
  }
  const bytes = buildDossier(out, {
    text_max_bytes: SENJA_DOSSIER_CAPS.text_max_bytes,
    screenshots: SENJA_DOSSIER_CAPS.screenshots,
    game_max_files: SENJA_DOSSIER_CAPS.game_max_files,
    game_max_bytes: SENJA_DOSSIER_CAPS.game_max_bytes,
    game_path_max_bytes: SENJA_DOSSIER_CAPS.game_path_max_bytes,
  });
  const dossierPath = join(out, "dossier.json");
  writeFileSync(dossierPath, bytes);
  console.log("wrote dossier.json (" + bytes.length + " B)");
  console.log("handed in " + copied + " files to " + out);
  return 0;
}

process.exitCode = senjaMain();
