# GuessTheSpire

A *Slay the Spire 2*-themed Wordle-style web app, starting with **Cropped Card Art** mode.

This repository is built primarily as a **hands-on learning project** to practice modern Angular, TypeScript, CSS, testing, and build-time data pipelines — with AI acting in a coach-first role. See [`AGENTS.md`](AGENTS.md) for the collaboration rules and coding conventions.

## Current Status

**Phase:** Foundations / Documentation (Milestone 0) — the Angular application has not been scaffolded yet.

See [`docs/project-spec.md`](docs/project-spec.md) for the full v1 specification, architecture, data strategy, and milestone roadmap.

## v1 Features (Mode 1: Cropped Card Art)

- **Daily Mode**: Deterministic card and crop focus point for each local calendar day (`YYYY-MM-DD`).
- **Unlimited Mode**: Random card and crop focus point with instant replay.
- **Progressive Zoom-Out / Uncrop**: Each wrong guess expands the visible region of the card portrait (up to 6 attempts).
- **Autocomplete Card Picker**: Case-insensitive search over valid *Slay the Spire 2* card names, excluding already-guessed cards, with full keyboard navigation.

*Out of scope for v1:* progressive attribute hints, stats/streaks & emoji share grid, extra game modes, user accounts, and backend services.

## Tech Stack

- **Frontend**: Angular 21+ (standalone components, Signals, built-in control flow, strict TypeScript)
- **Styling**: Plain modern CSS or SCSS with CSS custom properties
- **Testing**: Angular CLI unit test runner (`ng test` / Vitest)
- **Data Pipeline**: Node.js / TypeScript build-time sync script outputting static JSON + optimized portrait assets
- **Hosting**: Static SPA build (`ng build`)

## Prerequisites

- Node.js 22+
- npm 10+
- Angular CLI 21+

*(Once Milestone 1 is complete, quickstart commands like `npm install`, `ng serve`, and `ng test` will be added here.)*

## Planned Repository Layout

```text
GuessTheSpire/
├── AGENTS.md                        # Coach-first AI collaboration & coding conventions
├── README.md                        # This file
├── docs/
│   └── project-spec.md              # Full v1 spec, data strategy & roadmap
├── scripts/                         # Build/dev-time data sync & asset scripts
├── public/
│   ├── data/                        # Normalized cards.json & dataset-meta.json
│   └── assets/cards/                # Local optimized card portraits
└── src/
    └── app/
        ├── core/
        │   ├── engine/              # Pure, framework-agnostic game logic
        │   └── data/                # Card models & dataset loader
        └── features/
            └── cropped-card/        # Cropped Card Art UI components
```

## Data Sources & Disclaimer

- Card data and portraits are planned to be synced at dev/build time from open-source community projects such as **Spire Codex** ([`ptrlrd/spire-codex`](https://github.com/ptrlrd/spire-codex)) and **Spire Archive** ([`nkhoit/spire-archive`](https://github.com/nkhoit/spire-archive)), with local extraction via **GDRE Tools** ([`GDRETools/gdsdecomp`](https://github.com/GDRETools/gdsdecomp)) as a fallback.
- **Fan Project Disclaimer**: *Slay the Spire 2* and its card artwork, names, and assets are the intellectual property of **Mega Crit**. GuessTheSpire is an unofficial, non-commercial fan project created for learning purposes.


## Notes
This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.3.2.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
