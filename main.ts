// Entry for boost-x-daily-20261229-2000, the 29 December 2026 round.
// It reads POSTS.json beside the program, verifies that every entry is a
// distinct public X status address, and writes the same list to the output
// folder so the grader receives exactly what was entered.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const statusPattern = /^https:\/\/x\.com\/[A-Za-z0-9_]{1,15}\/status\/[0-9]+$/;
const inputDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

function fail(message: string): never {
  console.error(`POSTS.json rejected: ${message}`);
  process.exit(1);
}

let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(join(inputDir, "POSTS.json"), "utf8"));
} catch {
  fail("file is missing or is not valid JSON");
}

if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
  fail("top level must be an object");
}

const fields = Object.keys(parsed as Record<string, unknown>);
if (fields.length !== 1 || fields[0] !== "posts") {
  fail("the only field allowed is posts");
}

const posts = (parsed as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length === 0 || posts.length > 4) {
  fail("posts must hold between one and four addresses");
}

const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== "string" || !statusPattern.test(post)) {
    fail(`not an X status address: ${String(post)}`);
  }
  if (seen.has(post)) fail(`duplicate address: ${post}`);
  seen.add(post);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "POSTS.json"), JSON.stringify({ posts }, null, 2) + "\n");
console.log(`accepted ${posts.length} distinct post address(es) for the 29 December round`);
