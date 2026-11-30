// main.ts — The Monday Morning Commit Message
// Writes one sentence, in the voice of a git commit message, explaining
// why production broke on Monday morning, to
// $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt).
//
// The line: the Friday deploy passed all 4,000 tests, and the 4,001st
// was production itself — the one test that never ran, because it IS
// production. A sharp reversal (the deploy did everything right and
// still broke prod), plausible enough that any engineer who has watched
// green CI go red on Monday will nod, and short enough to read in one
// glance. Fixed text, so every run produces the exact same entry.
// Node 22, stdlib only, no network, fully deterministic.

import * as fs from "node:fs";
import * as path from "node:path";

// The entry, one sentence, 101 characters. "fix:" marks it as a commit
// message; the twist lands in the final clause — production itself was
// the one test the deploy never ran.
const ENTRY: string =
  "fix: Monday's outage was the Friday deploy, which passed all 4,000 tests; the 4,001st was production.";

function checkEntry(text: string): void {
  const codePoints = Array.from(text);
  if (codePoints.length < 1 || codePoints.length > 200) {
    throw new Error(
      `entry must be 1-200 characters, got ${codePoints.length}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be blank");
  }
  if (/[\r\n]/.test(text)) {
    throw new Error("entry must be a single line");
  }
  // Exactly one sentence: no internal period, one terminal period.
  if (!/^[^.]*\.$/.test(text)) {
    throw new Error("entry must be exactly one sentence");
  }
}

function resolveOutDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  return fromEnv !== undefined && fromEnv !== "" ? fromEnv : "/output";
}

function main(): void {
  checkEntry(ENTRY);
  const outDir = resolveOutDir();
  fs.mkdirSync(outDir, { recursive: true });
  const target = path.join(outDir, "entry.txt");
  fs.writeFileSync(target, ENTRY, { encoding: "utf8", flag: "w" });
  process.stdout.write(ENTRY + "\n");
}

main();
