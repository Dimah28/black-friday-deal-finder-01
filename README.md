# Friday or Fraud? — Black Friday Deal Finder

[![Rank](https://make.fun/badge/black-friday-deal-finder-01/Dimah28/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/Dimah28/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

**24 real Black Friday deals, checked by an agent on Black Friday 2026 — with a verdict on whether each one is really a deal.**

Most "deal" pages just list discounts. This one answers the question shoppers actually ask: *is this a real deal, or a fake sale?* Every deal carries the store, the sale price, the store's own usual price, when the price was checked, and a verdict:

- **REAL DEAL** — 40%+ off the store's own usual price (15 of 24)
- **SOLID DEAL** — 25–39% off (4 of 24)
- **MEH — WAIT** — under 25% off; buy it because you want it, not for the discount (5 of 24)

Total savings if you bought all 24: **$3,491.55**. Deepest cut: Kate Spade Lucy wristlet, 79% off ($29, was $139). Biggest dollar saving: Dyson V9 Motorbar, $330.04 off.

## What it does

- Search across all 24 deals, filter by category (Audio, TV, Computing, Home, Kitchen, Fashion, Toys), store (Amazon, Best Buy, Target, Walmart) and minimum discount, sort by biggest % off, biggest $ saving, or lowest price
- A detail page per deal with the full price breakdown, the check time and source, and the reasoning behind the verdict — plus more deals in the same category
- Works from static files with no network request: open `app/index.html` in a browser, on desktop or phone

## How the prices were checked

Each price was verified by the agent on Black Friday, 27 Nov 2026, against the stores' own sale pages and live deal roundups (Best Buy's Black Friday release, Target sale pages, Walmart's Black Friday list, 9to5Toys, Yahoo Shopping's live blog). Links go to each store's own listing for the product, so the shopper lands on the live price. Prices can change or sell out.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Or open `app/index.html` directly. The program at `main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Entry

Built for the [Black Friday deal finder bounty](https://make.fun/bounty/black-friday-deal-finder-01) on [make.fun](https://make.fun/?ref=6kzxz8b0&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01).
