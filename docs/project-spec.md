# GuessTheSpire — v1 Project Specification

> A *Slay the Spire 2*-themed Wordle-style web application, designed first and foremost as a hands-on learning project for modern Angular, TypeScript, CSS, unit testing, and data pipelines.

See also: [`README.md`](../README.md) · [`AGENTS.md`](../AGENTS.md)

---

## 1. Project Vision & Goals

- **Product goal**: Build a fast, clean, static web game inspired by Wordle/LoLdle/Pokedle, themed around *Slay the Spire 2*.
- **Primary goal (Learning)**: Maximize hands-on practice with modern Angular 21+ (standalone components, Signals, built-in control flow), strict TypeScript, CSS layout/transforms, accessibility, automated testing, and a small build-time data sync pipeline.
- **AI collaboration model**: Coach-first (see [`AGENTS.md`](../AGENTS.md)). AI explains concepts, reviews code, and suggests trade-offs, only writing implementation code when explicitly requested.

---

## 2. v1 Scope — Mode 1: Cropped Card Art

### Core Gameplay Loop

1. The player is shown a **tightly cropped region of a *Slay the Spire 2* card portrait** (artwork only — no card frame, title, cost badge, or rules text).
2. The player guesses the card name using an **autocomplete search input** populated from the valid card dataset.
3. On each **wrong guess**:
   - The guess is recorded in the attempt history.
   - The guessed card is removed from future autocomplete suggestions.
   - The viewport **progressively zooms out / expands the crop window** to reveal more of the artwork.
4. **Max attempts**: `6` (defined as a single configurable constant, e.g. `MAX_ATTEMPTS = 6`).
5. **Win**: Exact match on the target card ID ends the round immediately in a `'won'` state.
6. **Loss**: Reaching `MAX_ATTEMPTS` without matching ends the round in a `'lost'` state.
7. **End-of-round reveal**: On both win and loss, reveal the full uncropped card portrait, card name, and basic card details available in the dataset (e.g., character, type, rarity, energy cost).

### Game Modes

| Mode | Card & Crop Selection | Reset Behavior |
| --- | --- | --- |
| **Daily Mode** | Deterministic per calendar date (`YYYY-MM-DD`, using the player's **local date** so the puzzle resets naturally at local midnight, like Wordle). | One puzzle per day. Optional lightweight `localStorage` persistence of *today's* in-progress or completed round is a small v1 polish item (distinct from full stats/streaks). |
| **Unlimited Mode** | Random card and random crop focus point per round. | Includes a "New Card" / "Play Again" button to start a fresh round anytime. |

> **Why local date?** Using local `YYYY-MM-DD` avoids confusing mid-evening resets for players outside UTC. The date key builder should format `YYYY-MM-DD` explicitly rather than calling `.toISOString()`, which converts to UTC.

### Deterministic Crop & Progressive Zoom Design

#### Seeded Randomness (Daily Mode)
- Hash the string `${dateKey}:${datasetVersionSalt}` into a 32-bit unsigned integer seed.
- Feed the seed into a small deterministic PRNG such as **Mulberry32**.
- Derive both:
  - The target card index (or stable ID lookup).
  - The crop focus center `(cx, cy)` constrained inside a **safe inner region**, e.g. `cx ∈ [0.25, 0.75]` and `cy ∈ [0.25, 0.75]`, so the initial tight crop doesn't land on mostly empty margins or corners.

#### Progressive Zoom / Crop Levels
- Define a monotonically decreasing zoom schedule (or monotonically increasing visible fraction) across attempts `0..MAX_ATTEMPTS - 1`, ending at full portrait (`zoom = 1`) on round completion.
- Example schedule (tunable by playtesting):

  | Wrong guesses made | Zoom scale | Approximate visible area |
  | --- | --- | --- |
  | `0` (start) | `4.0×` | Very tight crop around `(cx, cy)` |
  | `1` | `3.2×` | Slight pull-back |
  | `2` | `2.6×` | Recognizable shapes/subjects |
  | `3` | `2.1×` | Most key visual cues |
  | `4` | `1.7×` | Broad context visible |
  | `5` (final guess) | `1.35×` | Nearly full artwork |
  | Round ended (`won`/`lost`) | `1.0×` | Full uncropped portrait |

- **Viewport clamping**: Clamp the pan/offset so the displayed crop box never goes outside `[0, 1]` on either axis. Even when `(cx, cy)` is near the edge of the safe zone and the zoom relaxes, no blank background gaps should appear inside the image frame.

#### Rendering Trade-off (Deliberate Learning Choice)

| Approach | Pros | Cons |
| --- | --- | --- |
| **CSS (`overflow: hidden` + `transform` / `object-position`)** | Simple, GPU-accelerated, crisp scaling, easy smooth zoom-out transitions, great CSS practice. | Full image URL is technically inspectable in DevTools (fine for a learning app with no anti-cheat). |
| **HTML5 `<canvas>` (`drawImage`)** | Pixel-level crop control, hides uncropped pixels from casual DOM inspection, great Canvas 2D practice. | Slightly more code for DPR scaling, smooth animation, loading states, and responsive sizing. |

Start with whichever you want to learn most — CSS transforms are recommended for simplicity in v1, and the pure crop-math module (`src/app/core/engine/`) can stay independent of the rendering technique so switching later is straightforward.

### Autocomplete UX

- **Matching**: Case-insensitive substring match with basic normalization (trim whitespace, collapse multiple spaces, optionally ignore punctuation like apostrophes/hyphens so `"strike"` or `"well laid"` match naturally).
- **Filtering**: Exclude cards that have already been guessed in the current round.
- **Validation**: Only allow submitting a valid card from the dataset; reject empty or unknown text with clear inline feedback.
- **Keyboard navigation**:
  - `ArrowDown` / `ArrowUp`: move active option highlight.
  - `Enter`: select highlighted option (or submit exact match if unambiguous).
  - `Escape`: close the suggestion list.
  - Follow ARIA combobox/listbox semantics (`role="combobox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`, `role="listbox"`, `role="option"`).

### Out of Scope for v1 (Post-v1 Roadmap)

Keep v1 focused and shippable. Defer the following until Mode 1 is complete:

- Progressive attribute hints on wrong guesses (character color, energy cost, rarity, card type).
- Player statistics, win streaks, guess distribution chart, and shareable Wordle-style emoji grid.
- Additional game modes (Classic attribute-comparison Wordle, Card Text / Rules guessing, Relic mode, Enemy/Monster mode).
- User accounts, backend API, databases, or global leaderboards.
- Multi-language localization.
- Server-side anti-cheat / image-hiding proxy.

---

## 3. Tech Stack & Architecture

### Tech Stack

| Layer | Choice | Notes |
| --- | --- | --- |
| **Framework** | **Angular 21+** | Standalone components, Signals-based reactivity, built-in control flow (`@if`, `@for`, `@switch`), strict TypeScript. |
| **Styling** | **Plain modern CSS or SCSS** | Use CSS custom properties (tokens) for theming and responsive layout. Keep UI library dependencies minimal to practice CSS fundamentals. |
| **Testing** | **Angular CLI unit test runner (`ng test`)** | Vitest in Angular 21. Focus first on thorough unit tests for the pure TypeScript game engine. |
| **Data Pipeline** | **Node.js / TypeScript sync script** | Runs at dev/build time to fetch, filter, normalize, and write static JSON + portrait assets. |
| **Hosting** | **Static SPA (`ng build`)** | Deployable to GitHub Pages, Cloudflare Pages, Netlify, or Vercel. Zero runtime backend needed. |

**Verified local environment**:
- Node.js `v22.14.0`
- npm `10.9.2`
- Angular CLI `21.2.28`

### Planned Project Structure

```text
GuessTheSpire/
├── AGENTS.md                        # Coach-first AI collaboration & coding conventions
├── README.md                        # Project overview & quickstart
├── docs/
│   └── project-spec.md              # This document
├── scripts/                         # Build/dev-time data sync & image processing scripts
├── public/
│   ├── data/
│   │   ├── cards.json               # Normalized, app-owned card dataset
│   │   └── dataset-meta.json        # Source, sync timestamp, game/patch version, counts
│   └── assets/
│       └── cards/                   # Optimized local card portrait images (e.g. .webp)
└── src/
    └── app/
        ├── core/
        │   ├── engine/              # Pure, framework-agnostic TS (PRNG, daily selector, crop math, game state, autocomplete)
        │   └── data/                # Card interfaces & static dataset loader/service
        └── features/
            └── cropped-card/        # Cropped Card Art UI components (Angular Signals)
                ├── cropped-art-viewer/
                ├── card-autocomplete/
                ├── guess-list/
                ├── round-result/
                └── cropped-card-page/
```

**Architectural boundary**: Everything inside `src/app/core/engine/` must be pure TypeScript with **no Angular imports**. This keeps game rules easy to reason about, trivial to unit test, and reusable across future modes.

---

## 4. Data Strategy — Sourcing *Slay the Spire 2* Data & Artwork

### Primary Strategy: Static Bundled Dataset via Sync Script

Instead of calling a community API live from the browser on every page load:

1. Run a build-time/dev-time sync script under `scripts/`.
2. Fetch or read from an upstream source.
3. Filter and normalize records into an **app-owned `cards.json`** schema and local image files under `public/assets/cards/`.
4. Serve everything statically with the Angular app.

**Benefits**:
- Zero runtime external API dependencies (no CORS issues, rate limits, or surprise downtime).
- Predictable, deterministic card list for Daily mode.
- The Angular app never couples directly to any upstream project's JSON format.

### Community Open-Source Data Sources

1. **Spire Codex** — [`github.com/ptrlrd/spire-codex`](https://github.com/ptrlrd/spire-codex) · [`spire-codex.com`](https://spire-codex.com)
   - Community *Slay the Spire 2* database and API extracted from game files.
   - Provides localized JSON data (typically under `data/{lang}/`) and extracted card portrait assets.
2. **Spire Archive** — [`github.com/nkhoit/spire-archive`](https://github.com/nkhoit/spire-archive)
   - Open-source parser and JSON API (e.g. `/api/sts2/cards`) built from `.pck` and C# assembly extraction.
3. **STS2 Database** — [`github.com/vitechliu/sts2_database`](https://github.com/vitechliu/sts2_database)
   - Secondary reference storing static per-card JSON files (`cards/{card_key}.json`).

> Verify current repository structure, endpoints, and licenses before writing the sync script, as *Slay the Spire 2* and community tools evolve quickly.

### Local Extraction Fallback (Owned Game Files)

*Slay the Spire 2* is built with Godot and packs its assets inside `sts2.pck`. If community repositories lack specific portraits or lag behind a patch, you can extract assets locally from your own copy of the game using **GDRE Tools (Godot RE Tools)** — [`github.com/GDRETools/gdsdecomp`](https://github.com/GDRETools/gdsdecomp):

1. Open `sts2.pck` from the game install directory in GDRE Tools.
2. Recover/extract the asset tree (card portraits are typically under `sts2/images/packed/card_portraits/`).
3. Godot `.ctex` textures are automatically converted into standard `.png` images that your sync script can optimize and copy into `public/assets/cards/`.

### App-Owned Normalized `Card` Schema

```ts
export interface Card {
  id: string;        // Stable unique slug/key (never rely solely on array index)
  name: string;      // Display name used in autocomplete & reveal
  character: string; // e.g. 'ironclad' | 'silent' | 'defect' | 'necrobinder' | 'regent' | 'colorless'
  type: string;      // e.g. 'attack' | 'skill' | 'power' | 'status' | 'curse'
  rarity: string;    // e.g. 'starter' | 'common' | 'uncommon' | 'rare' | 'special'
  cost: number | null; // Energy cost (null for unplayable or X-cost handled explicitly if needed)
  imagePath: string; // Relative path under public/, e.g. 'assets/cards/bash.webp'
}
```

### Sync Script Filtering & Asset Rules

- **Require a valid portrait image**: Skip any card missing portrait art so the game never renders a broken image.
- **Exclude placeholder/debug/internal entries**: Filter out unimplemented, event-only dummy, or beta placeholder cards not meant to be guessed.
- **Explicit pool decision**: Decide cleanly whether to include `colorless`, `status`, and `curse` cards in the playable guess pool (and document the decision in `dataset-meta.json` so Daily mode stays consistent).
- **Optimize image assets**: Convert source PNGs to `.webp` (resized to a sensible max dimension, e.g. `512px` wide) to keep the static bundle fast and lightweight.
- **Track sync metadata**: Emit `public/data/dataset-meta.json` containing:
  - upstream source name & URL/commit,
  - sync date (ISO timestamp),
  - game/patch version (if known),
  - total card count and pool filtering rules.

### Patch Resilience (Daily Mode Stability)

Because *Slay the Spire 2* receives active balance and content patches:
- Avoid reshuffling the existing order of cards when new cards are added.
- **Append** newly discovered cards rather than re-sorting the entire list, or pin a versioned card-ID manifest per season/patch so past and active Daily puzzles remain stable.
- Handle missing/renamed cards gracefully if a player reloads a saved Daily round after a patch update.

### IP, Licensing & Attribution

- *Slay the Spire 2* and its card artwork, names, and universe are the intellectual property of **Mega Crit**.
- GuessTheSpire is a **non-commercial fan project** built for educational purposes.
- Check the license of each upstream community data repository before redistributing or bundling derived JSON/assets.
- Attribute Mega Crit and the community data source(s) clearly in the README and app footer.
- **Repository strategy**: Decide early whether to commit optimized assets (`public/assets/cards/`) or gitignore them and regenerate them via the sync script.
  - *Committing* makes cloning and CI deploys effortless (best for small `.webp` sets if licensing permits).
  - *Gitignoring* keeps the repo lighter and avoids storing third-party game art directly in Git history (requires running the sync script locally/in CI).

---

## 5. Learning-First Milestone Plan

| Milestone | Goal | Key Learning Focus |
| --- | --- | --- |
| **0. Foundations** *(current)* | Write `docs/project-spec.md`, `README.md`, and `AGENTS.md`. | Scoping, architecture boundaries, data strategy. |
| **1. Workspace Setup** | Scaffold Angular 21 app (`ng new`), create folder layout, verify `ng serve` & `ng test`. | Angular 21 CLI project layout, strict `tsconfig`, Vitest runner. |
| **2. Mock Data → Sync Script** | Start with a 5–10 card mock dataset to unblock dev immediately; then write the Node/TS sync script against Spire Codex or Spire Archive. | JSON normalization, Node scripting, image optimization (`.webp`). |
| **3. Pure Game Engine** | Build & unit-test `src/app/core/engine/`: seeded PRNG, daily puzzle resolver, crop window clamping math, round state reducer/helpers, autocomplete normalizer/filter. | Pure TypeScript, determinism, edge cases, unit testing. |
| **4. Cropped Card Art UI** | Build `CroppedArtViewer`, `CardAutocomplete`, `GuessList`, `RoundResult`, and page container using Signals and built-in control flow. | Angular Signals, `input()`/`output()`, `@if`/`@for`, ARIA keyboard UX. |
| **5. Modes & Polish** | Wire Daily vs Unlimited switching, optional today-only `localStorage` persistence, responsive CSS layout, loading/error states. | State orchestration, CSS layout & transitions, browser storage. |
| **6. Build & Deploy** | Run `ng build`, inspect bundle/asset sizes, and deploy to a static host (GitHub Pages / Cloudflare Pages / Netlify / Vercel). | Production builds, static hosting, base href/asset paths. |
