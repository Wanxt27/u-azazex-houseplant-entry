import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The review is assembled from its beats so each clause can be read
// on its own: the rating, the watering, the performing for guests,
// the week away, and the plant's closing verdict.
const RATING = "Two stars:";
const WATERING = "watered on a schedule only he understands,";
const PERFORMING = "sung to for guests,";
const WEEK_AWAY =
  "then left a week with a stranger who drowned me twice a day.";
const VERDICT = "I survive out of spite.";

function buildReview(): string {
  return [RATING, WATERING, PERFORMING, WEEK_AWAY, VERDICT].join(" ");
}

// The sealed gate: UTF-8 text of 1-199 characters, exactly one line,
// not only whitespace, carrying the rating and the verdict.
function assertReview(text: string): void {
  const bytes = Buffer.byteLength(text, "utf8");
  if (text.length < 1 || text.length > 199) {
    throw new Error(`review must be 1-199 characters, got ${text.length}`);
  }
  if (bytes > 199) {
    throw new Error(`review must be at most 199 bytes, got ${bytes}`);
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("review must be a single line");
  }
  if (text.trim().length === 0) {
    throw new Error("review must not be only whitespace");
  }
  if (!text.startsWith(RATING) || !text.endsWith(VERDICT)) {
    throw new Error("review must open with the rating and close with the verdict");
  }
}

function main(): void {
  const review = buildReview();
  assertReview(review);

  const outDir = process.env.OUTPUT_DIR ?? "/output";
  const target = join(outDir, "entry.txt");
  mkdirSync(outDir, { recursive: true });

  // Clear only the previous entry file; the output directory itself
  // is a mount point the program must never delete.
  if (existsSync(target)) {
    rmSync(target, { force: true });
  }
  writeFileSync(target, review + "\n", "utf8");

  // Read back and confirm the file holds exactly the review built.
  const written = readFileSync(target, "utf8");
  const body = written.endsWith("\n") ? written.slice(0, -1) : written;
  if (body !== review) {
    throw new Error("read-back does not match the built review");
  }
  assertReview(body);
  console.log(`wrote ${target}: ${review.length} characters, one line`);
}

main();
