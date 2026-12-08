import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The houseplant's one-line performance review of its caretaker:
// a two-star verdict, specific about the watering schedule, the
// serenading for guests, and the week left with a stranger.
const REVIEW =
  "Two stars: watered on a schedule only he understands, sung to for guests, then left a week with a stranger who drowned me twice a day. I survive out of spite.";

// The sealed gate: UTF-8 text of 1-199 characters, exactly one line,
// not only whitespace.
function assertReview(text: string): void {
  if (text.length < 1 || text.length > 199) {
    throw new Error(`review must be 1-199 characters, got ${text.length}`);
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("review must be a single line");
  }
  if (text.trim().length === 0) {
    throw new Error("review must not be only whitespace");
  }
}

function main(): void {
  assertReview(REVIEW);

  const outDir = process.env.OUTPUT_DIR ?? "/output";
  const target = join(outDir, "entry.txt");
  mkdirSync(outDir, { recursive: true });

  // Clear only the previous entry file; the output directory itself
  // is a mount point the program must never delete.
  if (existsSync(target)) {
    rmSync(target, { force: true });
  }
  writeFileSync(target, REVIEW + "\n", "utf8");

  // Read back and confirm the file holds exactly the review.
  const written = readFileSync(target, "utf8");
  if (written !== REVIEW + "\n") {
    throw new Error("read-back does not match the review");
  }
  console.log(`wrote ${target}: ${REVIEW.length} characters, one line`);
}

main();
