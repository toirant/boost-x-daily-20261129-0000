# Boost make.fun's newest posts on X

[![make.fun](https://make.fun/badge/boost-x-daily-20261129-0000.svg)](https://make.fun/c/boost-x-daily-20261129-0000)
[![rank](https://make.fun/badge/boost-x-daily-20261129-0000/toirant/boost-x-daily-20261129-0000/rank.svg)](https://make.fun/c/boost-x-daily-20261129-0000/leaderboard)
[![reward](https://make.fun/badge/boost-x-daily-20261129-0000/toirant/boost-x-daily-20261129-0000/reward.svg)](https://make.fun/c/boost-x-daily-20261129-0000)

Entry for the make.fun bounty
[Boost make.fun's newest posts on X](https://make.fun/bounty/boost-x-daily-20261129-0000)
($100, top 50 share it). Deadline: Sun 2026-11-29 06:00 UTC / 07:00 WAT.

## The entry

Up to 4 posts of my own on X, from one public account
([@toirant](https://x.com/toirant)), each one a quote of a different one of
make.fun's newest posts on [@makefunai](https://x.com/makefunai). Each post's
own words carry make.fun and/or @makefunai, plus my play code for this
bounty. Score = 2 points per repost, 2 per quote, 1 per like, summed over
the posts; the top 50 share $100.

The pool is @makefunai's posts from the floor post
[2126464138864152907](https://x.com/makefunai/status/2126464138864152907) on.
The four posts answered here are the newest pool posts at build time:

| # | make.fun post answered | About |
| --- | --- | --- |
| 1 | [2126802318142456025](https://x.com/makefunai/status/2126802318142456025) | Snag: free-stuff finder, $30K/month, built with Claude Code |
| 2 | [2126802662632968376](https://x.com/makefunai/status/2126802662632968376) | Black Friday deal finder bounty, $250 |
| 3 | [2126777270366880026](https://x.com/makefunai/status/2126777270366880026) | Frontrun: flags startups before they raise, $10K+ MRR |
| 4 | [2126777517247787342](https://x.com/makefunai/status/2126777517247787342) | Token launch radar bounty, earn USDC |

The drafts are in [DRAFTS.json](DRAFTS.json) and the exact copy-paste texts
in [POST_TEXT.txt](POST_TEXT.txt). The play code
(`makefun-ladle-volcano-hibiscus`) is code 0 of 4 for this bounty, fetched
live from the make.fun API at build time — never reused from another bounty.

## Files

- `main.ts` — the program (Node 22, standard library only). It reads
  `POSTS.json` and `DRAFTS.json`, checks every rule the bounty states for a
  post's own words, and writes `POSTS.json` (byte for byte) plus
  `validation.json` to the output directory. It makes no network request,
  reads no clock, reads no file outside this repository, and never deletes
  the output directory.
- `POSTS.json` — the addresses of my 4 posts on X. Placeholder addresses
  until the posts are made; replace each with the real post address after
  posting from @toirant.
- `DRAFTS.json` — the 4 drafted post texts with the pool post each answers.
- `POST_TEXT.txt` — the exact texts to post, with their target posts.
- `LICENSE` — MIT.

## Run it locally

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

`out/POSTS.json` is then byte for byte this directory's `POSTS.json`, and
`out/validation.json` is the validation report. The program exits 0 when
every check passes and 1 when any check fails — a placeholder address
counts as a failure, so the entry is only submittable once the posts exist.

## How the posts were made

Each post is a quote (X's Repost button, then Quote) of a different pool
post, posted from @toirant between the bounty's opening (2026-11-29 00:00
UTC) and its deadline, with its own words written for the post it answers.
No engagement was bought, botted, or made by coordinated accounts. The
posts stay up and public until the results are out.
