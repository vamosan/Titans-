# TSGN Titans — Official Club Website

Official club website for **TSGN Titans Cricket Club** (Est. 2022 · Frankfurt am Main, Germany), designed with a Hybrid **Dark Floodlight Arena** + **Warm Editorial Chronicle** aesthetic.

## Features
- **Floodlight Stadium Hero & Headliners**: Live club KPIs, recent form, clickable squad headliners, and kinetic club marquee.
- **3D Holographic Squad Locker Room**: Mouse-reactive 3D foil trading cards for all 22 canonical Titans (cleanly deduplicated from Ruchi Masters / CricHeroes stats) with role filters, search, sort, and Random Titan Spotlight.
- **Full Individual Player Dossiers**: 4-axis skill diamond radar, 2026 campaign scorecard, nickname, walkout anthem, signature weapon, teammate quote, fun fact, keyboard squad flipping (`←` / `→`), and **one-click downloadable PNG Player Card** for WhatsApp / Instagram.
- **The Journey of the Titans (2022–2026)**: Interactive editorial club timeline with clickable chapter heroes.
- **Titans Honor Roll & Internal Leaderboards**: Dressing room awards + ranked visual bar charts (MVP, Runs, Wickets, Sixes, Safe Hands).
- **Matchday Center & Moments Vault**: Fixtures, results, CricHeroes links, filterable photo/video gallery with lightbox.
- **PIN-Protected Captain Studio (`functions/api/club-data.ts`)**: Live CMS backed by Cloudflare KV so captains can upload player portraits, club logo, hero banner, journey milestones, matches, and gallery moments from any device (default PIN: `2026`).

## Local Development
```bash
npm install
npm run dev
```

## Connecting to Cloudflare Workers (`titans` · `titanscricket.eu`)
1. Connected to GitHub (`https://github.com/vamosan/Titans-.git`), production branch `main`.
2. Build settings in Cloudflare Workers Builds:
   - **Build command**: `npm run build`
   - **Deploy command**: `npx wrangler deploy`
   - Configured via `wrangler.jsonc` (`name: "titans"`, static `./dist` assets + `worker/index.ts` API).
3. Attach **`titanscricket.eu`** (and `www.titanscricket.eu`) under the Worker's **Domains** tab.
4. *(Optional for multi-device live edits in Captain Studio)* Create a separate KV Namespace named `TITANS_KV` and bind it under **Settings → Bindings → KV namespace** with variable name `TITANS_KV`.
