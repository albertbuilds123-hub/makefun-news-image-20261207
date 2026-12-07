# Monday 7 December 2026 — the world's news in one image

A broadsheet front page summing up Monday 7 December 2026, drawn from
scratch. The lead story is the attack in Congo that killed an Ebola
rescue driver, with the rest of the day's news across regions and fields
below it. The page names its day in the masthead and the footer, so the
image stands alone as a record of that one day.

[![make.fun](https://make.fun/badge/news-image-20261207.svg)](https://make.fun/c/news-image-20261207)
[![Rank](https://make.fun/badge/news-image-20261207/albertbuilds123-hub/makefun-news-image-20261207/rank.svg)](https://make.fun/c/news-image-20261207)
[![Reward](https://make.fun/badge/news-image-20261207/albertbuilds123-hub/makefun-news-image-20261207/reward.svg)](https://make.fun/c/news-image-20261207)

## The entry

- `entry.png` — the front page, 1024×1024, drawn by hand with no
  photograph and no copied artwork.
- `main.ts` — a small Node 22 program (standard library only) that
  copies `entry.png` to the output directory, checks it is a whole PNG
  or JPEG of at most 1 MiB and 1024×1024 pixels, and verifies the copy
  byte for byte before it finishes.

## How the page is laid out

The masthead carries the date, Monday 7 December 2026. The lead takes
the top of the page: the attack in Congo that killed an Ebola rescue
driver. Shorter stories from other regions and fields run beneath it,
each with its own picture and a one-line label, and an "also today"
strip along the bottom carries the rest of the day. Nothing on the page
is about any other day.

Run it with:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

It prints the output file, its size in bytes and its dimensions.

## The competition

[Sum up 7 December's world news in one image](https://make.fun/c/news-image-20261207) — $100 shared by the 50 best-ranked entries, judged by an AI that compares the images two at a time.
