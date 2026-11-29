// Boost make.fun's newest posts on X — entry validator.
//
// This program is the entry's deliverable for the bounty
// "boost-x-daily-20261129-0000". It reads the list of the entrant's X posts
// (POSTS.json) and the drafts that back them (DRAFTS.json), checks every
// rule the bounty states for a post's own words, and writes a validation
// report plus a byte-for-byte copy of POSTS.json into the output directory.
//
// Rules checked (from the bounty's RULES.txt):
//   - POSTS.json names 1 to 4 posts, all from one X account.
//   - Every post address is https://x.com/<handle>/status/<digits>
//     (twitter.com accepted the same way).
//   - No placeholder address survives: a placeholder means the posts have
//     not been made yet, and the entry is not ready to submit.
//   - Every draft is at most 280 characters long.
//   - Every draft's own words carry "make.fun" (written out or as a link)
//     and/or a tag of "@makefunai".
//   - Every draft carries one of the entrant's play codes for this bounty,
//     "makefun-" followed by three words.
//   - Every draft answers a different post of make.fun's pool: a post of
//     @makefunai whose id is at or above the floor post's id.
//   - No two drafts answer the same pool post.
//
// The program uses only the Node standard library. It makes no network
// request, reads no wall clock, and reads no file outside this repository.
// Its two runs write the same bytes: the report carries no timestamps,
// no random values, and its lists are in file order. It never deletes the
// output directory itself; it only creates it if it is missing.
//
// Usage (from the repository root):
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Exit code is 0 when every check passes and 1 when any check fails.
// The report is still written either way, so a failure can be read.

import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// The first @makefunai post of this bounty's pool, named by the bounty page
// and the kit's RULES.txt. Every pool post has an id at or above this one.
const FLOOR_POST_ID = 2126464138864152907n;

// The entrant's play code for THIS bounty, fetched live from
// GET /api/competitions/boost-x-daily-20261129-0000/play-code.
// Any of the account's four codes for this bounty passes; code 0 is used.
const PLAY_CODE = "makefun-ladle-volcano-hibiscus";

// A post address is a plain X status link: handle, then /status/, then digits.
const POST_URL = /^https:\/\/(x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/([0-9]+)$/;

// A play code is "makefun-" followed by exactly three lowercase words.
const PLAY_CODE_PATTERN = /^makefun-[a-z]+-[a-z]+-[a-z]+$/;

// The placeholder the repository ships with before the posts are made.
const PLACEHOLDER_URL = "https://x.com/toirant/status/0";

const MAX_POSTS = 4;
const MAX_CHARS = 280;

function readJson(path, label) {
  if (!existsSync(path)) {
    return { value: null, error: `${label} is missing (${path})` };
  }
  let parsed;
  try {
    parsed = JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    return { value: null, error: `${label} is not valid JSON: ${error.message}` };
  }
  return { value: parsed, error: null };
}

function checkPosts(posts, checks) {
  if (!posts || !Array.isArray(posts.posts)) {
    checks.push({ name: "posts-list", ok: false, detail: "POSTS.json must hold an object with a \"posts\" list" });
    return [];
  }
  const list = posts.posts;
  checks.push({
    name: "posts-count",
    ok: list.length >= 1 && list.length <= MAX_POSTS,
    detail: `${list.length} post(s), allowed 1 to ${MAX_POSTS}`,
  });
  const handles = new Set();
  const ids = new Set();
  let sawPlaceholder = false;
  for (const url of list) {
    if (url === PLACEHOLDER_URL) {
      sawPlaceholder = true;
      continue;
    }
    const match = typeof url === "string" ? url.match(POST_URL) : null;
    if (!match) {
      checks.push({ name: `post-url:${url}`, ok: false, detail: "not an https://x.com/<handle>/status/<id> address" });
      continue;
    }
    handles.add(match[2]);
    ids.add(match[3]);
  }
  checks.push({
    name: "posts-placeholder",
    ok: !sawPlaceholder,
    detail: sawPlaceholder
      ? "a placeholder address is still present; post from @toirant and replace it with the real address"
      : "no placeholder address present",
  });
  checks.push({
    name: "posts-one-account",
    ok: handles.size <= 1,
    detail: handles.size <= 1
      ? `all posts from one account${handles.size === 1 ? ` (@${[...handles][0]})` : ""}`
      : `posts come from ${handles.size} accounts: ${[...handles].join(", ")}`,
  });
  checks.push({
    name: "posts-entrant-account",
    ok: [...handles].every((handle) => handle.toLowerCase() === "toirant"),
    detail:
      handles.size === 0
        ? "no post address to check yet"
        : [...handles].every((handle) => handle.toLowerCase() === "toirant")
          ? "every post is from the entrant's account @toirant"
          : `a post is not from @toirant: ${[...handles].join(", ")}`,
  });
  checks.push({
    name: "posts-distinct",
    ok: ids.size === list.filter((url) => url !== PLACEHOLDER_URL).length,
    detail: `${ids.size} distinct post id(s)`,
  });
  return list;
}

function checkDrafts(drafts, checks) {
  if (!drafts || !Array.isArray(drafts.drafts)) {
    checks.push({ name: "drafts-list", ok: false, detail: "DRAFTS.json must hold an object with a \"drafts\" list" });
    return;
  }
  const list = drafts.drafts;
  checks.push({
    name: "drafts-count",
    ok: list.length >= 1 && list.length <= MAX_POSTS,
    detail: `${list.length} draft(s), allowed 1 to ${MAX_POSTS}`,
  });
  if (drafts.playCode !== PLAY_CODE) {
    checks.push({
      name: "drafts-play-code-record",
      ok: false,
      detail: "DRAFTS.json does not record this bounty's play code",
    });
  } else {
    checks.push({ name: "drafts-play-code-record", ok: true, detail: "DRAFTS.json records this bounty's play code" });
  }
  const targets = new Set();
  list.forEach((draft, index) => {
    const label = `draft-${index + 1}`;
    const text = typeof draft.text === "string" ? draft.text : "";
    checks.push({
      name: `${label}-length`,
      ok: text.length >= 1 && text.length <= MAX_CHARS,
      detail: `${text.length} characters, allowed 1 to ${MAX_CHARS}`,
    });
    const mentionsMakeFun =
      text.toLowerCase().includes("make.fun") || text.toLowerCase().includes("@makefunai");
    checks.push({
      name: `${label}-mentions-makefun`,
      ok: mentionsMakeFun,
      detail: mentionsMakeFun
        ? "own words carry make.fun and/or @makefunai"
        : "own words carry neither make.fun nor @makefunai",
    });
    const codes = text.match(/makefun-[a-z]+-[a-z]+-[a-z]+/g) || [];
    checks.push({
      name: `${label}-play-code`,
      ok: codes.includes(PLAY_CODE) && codes.every((code) => PLAY_CODE_PATTERN.test(code)),
      detail: codes.includes(PLAY_CODE)
        ? "carries this bounty's play code"
        : "does not carry this bounty's play code",
    });
    const targetId = typeof draft.targetId === "string" ? draft.targetId : "";
    const targetOk = /^[0-9]+$/.test(targetId) && BigInt(targetId) >= FLOOR_POST_ID;
    checks.push({
      name: `${label}-pool-post`,
      ok: targetOk,
      detail: targetOk
        ? `answers @makefunai post ${targetId}, at or above the floor post ${FLOOR_POST_ID}`
        : `target ${targetId || "(none)"} is not a pool post at or above the floor post ${FLOOR_POST_ID}`,
    });
    const targetUrlOk =
      typeof draft.targetUrl === "string" &&
      draft.targetUrl === `https://x.com/makefunai/status/${targetId}`;
    checks.push({
      name: `${label}-target-url`,
      ok: targetUrlOk,
      detail: targetUrlOk ? "target address matches the target id" : "target address does not match the target id",
    });
    checks.push({
      name: `${label}-method`,
      ok: draft.method === "quote" || draft.method === "reply",
      detail: `method is ${draft.method || "(none)"}; a quote or a direct reply ties the post to the pool post`,
    });
    if (targets.has(targetId)) {
      checks.push({ name: `${label}-target-unique`, ok: false, detail: `pool post ${targetId} is answered twice` });
    } else {
      targets.add(targetId);
      checks.push({ name: `${label}-target-unique`, ok: true, detail: "pool post answered once" });
    }
  });
}

function main() {
  // Inputs live beside this file (the repository root), unless
  // MAKEFUN_BOT_DIR names another directory for them.
  const here = dirname(fileURLToPath(import.meta.url));
  const botDir = process.env.MAKEFUN_BOT_DIR
    ? resolve(process.cwd(), process.env.MAKEFUN_BOT_DIR)
    : here;
  // Outputs go to MAKEFUN_OUTPUT_DIR, or /output when it is not set.
  // The directory is created when missing, never deleted.
  const outDir = process.env.MAKEFUN_OUTPUT_DIR
    ? resolve(process.cwd(), process.env.MAKEFUN_OUTPUT_DIR)
    : "/output";
  mkdirSync(outDir, { recursive: true });

  const checks = [];
  const postsPath = join(botDir, "POSTS.json");
  const draftsPath = join(botDir, "DRAFTS.json");

  const posts = readJson(postsPath, "POSTS.json");
  if (posts.error) {
    checks.push({ name: "posts-read", ok: false, detail: posts.error });
  } else {
    checks.push({ name: "posts-read", ok: true, detail: "POSTS.json read" });
    checkPosts(posts.value, checks);
  }

  const drafts = readJson(draftsPath, "DRAFTS.json");
  if (drafts.error) {
    checks.push({ name: "drafts-read", ok: false, detail: drafts.error });
  } else {
    checks.push({ name: "drafts-read", ok: true, detail: "DRAFTS.json read" });
    checkDrafts(drafts.value, checks);
  }

  // The two lists must name the same number of posts.
  if (posts.value && Array.isArray(posts.value.posts) && drafts.value && Array.isArray(drafts.value.drafts)) {
    checks.push({
      name: "posts-drafts-match",
      ok: posts.value.posts.length === drafts.value.drafts.length,
      detail: `${posts.value.posts.length} post address(es) for ${drafts.value.drafts.length} draft(s)`,
    });
  }

  const failures = checks.filter((check) => !check.ok).length;
  const report = {
    bounty: "boost-x-daily-20261129-0000",
    account: "toirant",
    floorPostId: FLOOR_POST_ID.toString(),
    playCode: PLAY_CODE,
    checks,
    passed: failures === 0,
    failures,
  };

  // POSTS.json is copied byte for byte, so the house reads exactly what
  // the repository holds. The report is written beside it.
  if (existsSync(postsPath)) {
    copyFileSync(postsPath, join(outDir, "POSTS.json"));
  }
  writeFileSync(join(outDir, "validation.json"), `${JSON.stringify(report, null, 2)}\n`, "utf8");

  if (failures > 0) {
    console.error(`validation failed: ${failures} check(s) failed; see validation.json in ${outDir}`);
    process.exitCode = 1;
  } else {
    console.log(`validation passed: ${checks.length} check(s); report written to ${outDir}`);
  }
}

main();
