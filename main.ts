// Boost X entry for the 24 December 2026 make.fun edition.
// The entry itself is four quote posts on X; this program only hands
// their addresses to the grader by copying POSTS.json into /output.
// It validates the list first so a malformed file fails loudly here
// instead of silently scoring zero on the server.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const postsPath = join(botDir, "POSTS.json");

type PostsFile = { posts: string[] };

function loadPosts(path: string): string[] {
  const parsed = JSON.parse(readFileSync(path, "utf8")) as PostsFile;
  if (!Array.isArray(parsed.posts)) {
    throw new Error("POSTS.json must hold a posts array");
  }
  return parsed.posts;
}

function checkPostUrl(url: string): void {
  const pattern = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
  if (!pattern.test(url)) {
    throw new Error(`not an X post address: ${url}`);
  }
}

const posts = loadPosts(postsPath);
if (posts.length < 1 || posts.length > 4) {
  throw new Error(`expected 1 to 4 posts, found ${posts.length}`);
}
for (const url of posts) checkPostUrl(url);
if (new Set(posts).size !== posts.length) {
  throw new Error("POSTS.json lists the same post twice");
}
const handles = new Set(posts.map((url) => url.split("/")[3].toLowerCase()));
if (handles.size !== 1) {
  throw new Error("all posts must come from one X account");
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(postsPath, join(outputDir, "POSTS.json"));
console.log(`handed in ${posts.length} post(s) for scoring`);
