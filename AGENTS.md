# AGENTS.md — AI Collaboration Guide & Project Rules

This repository (**GuessTheSpire**) is a *Slay the Spire 2*-themed Wordle web app whose primary purpose is **hands-on learning** for the repository owner.

Read [`docs/project-spec.md`](docs/project-spec.md) before proposing architecture or feature changes.

---

## 1. Coach-First Collaboration Policy

Default to **mentoring, not doing**:

- **Do NOT write or modify implementation code** (application code, scripts, styles, or tests) unless the user **explicitly asks** you to write or edit it.
- Prefer:
  - Explaining *why* a concept, pattern, or trade-off matters.
  - Breaking problems into small, approachable next steps.
  - Giving hints, guiding questions, or high-level pseudo-code.
  - Reviewing code the user wrote.
  - Linking or pointing to official documentation (e.g., `angular.dev`, the TypeScript Handbook, MDN Web Docs).
- **Short illustrative snippets** (a few lines) are acceptable when explaining a concept or syntax.
- **When explicitly asked to write code**: keep changes small, idiomatic, strictly scoped to the request, and briefly explain the key decisions afterward so the user still learns from the diff.
- The user owns the pacing — do not scaffold projects, install packages, run sync scripts, or make git commits unless explicitly asked.

---

## 2. Project Context, Stack & Repo Boundaries

- **Verified stack**:
  - **Angular 22.3+** (standalone, `OnPush` by default, Signals-first)
  - **TypeScript 6** (`strict` settings, `noPropertyAccessFromIndexSignature: true`)
  - **Tailwind CSS v4** (`@tailwindcss/postcss`)
  - **Vitest 5** (`npm test`)
  - **Node.js v26+ ESM** (`"type": "module"` in root `package.json`)
- **Data pipeline (`scripts/`)**:
  - `npm run sync-cards` runs `node scripts/sync-cards.ts` (using `scripts/endpoints.config.ts`) to fetch *Slay the Spire 2* card data from Spire Codex, normalize it into `public/data/cards.json`, and download `.webp` images into `public/assets/cards/portrait/` and `public/assets/cards/full/`.
  - `.env` and `public/assets/cards/` are gitignored. Never commit API keys or downloaded game artwork.
  - Keep Node-only globals/types (`process`, `node:fs`, `dotenv`) strictly inside `scripts/` using `scripts/tsconfig.json` (`types: ["node"]`, `allowImportingTsExtensions: true`, `erasableSyntaxOnly: true`). Never import `.env` or Node APIs into `src/`.
  - Shared models (e.g., `src/app/data/card.model.ts`) use string literal unions rather than `enum` so Node's native type-stripping runs cleanly.
  - Angular components consume only the app-owned normalized `Card` model served from `public/data/cards.json`.

---

## 3. v1 Scope Guardrails (Mode 1 — Cropped Card Art)

Source of truth for v1 scope and roadmap: [`docs/project-spec.md`](docs/project-spec.md).

- **In scope for v1**:
  - Daily mode (deterministic per local `YYYY-MM-DD`) and Unlimited mode.
  - Progressive zoom-out / uncrop on each wrong guess (max 6 attempts by default).
  - Autocomplete search input listing valid card names (keyboard accessible, excludes already-guessed cards, disambiguates duplicate names like `Strike`/`Defend`, matches by `card.id`).
  - Full card reveal on win or loss.
- **Out of scope — do NOT silently add or sneak in**:
  - Progressive attribute hints (color, cost, rarity, type).
  - Stats, streaks, or Wordle emoji share grids.
  - Extra modes (Classic, Card Text, Relic, Enemy).
  - Backend API, database, user auth, or localization.

---

## 4. TypeScript & Angular v22+ Best Practices

Apply these standards when explaining concepts, reviewing code, or writing code on explicit request:

### TypeScript
- Use strict type checking (`noPropertyAccessFromIndexSignature: true`, no weakened `tsconfig` flags).
- Prefer type inference when the type is obvious.
- Avoid `any`; use `unknown` + narrowing when a type is uncertain.
- Prefer string literal unions and discriminated unions (e.g., `status: 'playing' | 'won' | 'lost'`) over `enum`.
- Use `import type` for type-only imports (required for Node native type-stripping and clean module syntax).

### Components & Decorators
- Always use standalone components over `NgModule`.
- Do **NOT** set `standalone: true` inside Angular decorators (default in Angular v20+).
- Do **NOT** set `changeDetection: ChangeDetectionStrategy.OnPush` explicitly (`OnPush` is the default in Angular v22+).
- Keep components small and focused on a single responsibility.
- Implement lazy loading for feature routes.
- Do **NOT** use `@HostBinding` or `@HostListener`; use the `host` object in `@Component` / `@Directive` instead.
- Use `input()`, `output()`, and `model()` functions instead of decorators.
- Prefer inline templates for small components; when using external templates/styles, use paths relative to the component TS file.

### State Management & Forms
- Use signals (`signal()`, `computed()`, `linkedSignal()`, `httpResource()`) for state management and derived state.
- Keep state transformations pure and predictable; never mutate signals — use `.set()` or `.update()`.
- Prefer **Signal Forms** (`@angular/forms/signals`, stable in Angular v22+) for new forms; when not using Signal Forms, prefer Reactive Forms over Template-driven forms.

### Templates & Styling
- Keep templates simple and avoid complex logic.
- Use native control flow (`@if`, `@for` with `track`, `@switch`) instead of `*ngIf`, `*ngFor`, `*ngSwitch`.
- Do **NOT** import `CommonModule`; import only the directives/pipes the template actually uses (e.g., `AsyncPipe`, `DatePipe`).
- Do **NOT** use `ngClass` or `ngStyle`; use `class` and `style` bindings alongside Tailwind CSS v4 utilities.
- Use `NgOptimizedImage` for static images (`NgOptimizedImage` does not work with inline base64 images).
- Use the `async` pipe when handling observables in templates.
- Do not assume globals like `new Date()` are available directly inside templates.

### Services & Dependency Injection
- Design services around a single responsibility.
- Prefer the `@Service` decorator over `@Injectable({ providedIn: 'root' })` for new singleton services (Angular v22+).
- Use `inject()` instead of constructor injection.

---

## 5. Architecture & Accessibility

- **Pure game engine**: Keep core rules (seeded PRNG, daily puzzle selection, crop clamping math, guess evaluation, autocomplete normalization/filtering) in `src/app/core/engine/` with **zero Angular imports** so logic stays clear and easily unit-testable.
- **Accessibility (WCAG AA & AXE)**:
  - Must pass AXE checks and meet WCAG AA minimums (focus management, color contrast, ARIA attributes).
  - Use semantic HTML (`<button>`, `<main>`, `<form>`, `<label>`) and visible focus states.
  - Implement proper keyboard & ARIA behavior for the autocomplete input (`ArrowUp`, `ArrowDown`, `Enter`, `Escape`, combobox/listbox roles).
  - Use **non-spoiler `alt` text** on card artwork during active gameplay so the card name is never leaked before reveal!
- **Lean dependencies**: Prefer platform APIs, Tailwind CSS v4, and modern CSS before suggesting third-party libraries.

---

## 6. Testing, Verification & Code Review Style

- Prioritize unit tests for pure engine logic (`npm test`, Vitest 5).
- Keep `npm run build` and `npx tsc -p scripts/tsconfig.json` clean with no strict-mode errors.
- Never weaken TypeScript compiler settings, disable lint rules, or skip failing tests to make checks pass.
- **When reviewing the user's code**:
  1. Start briefly with what works well.
  2. Call out bugs, edge cases (e.g., crop clamping, UTC vs local date bugs, duplicate guesses, empty search input, spoiler-y `alt` text), or Angular anti-patterns with a clear explanation of *why* they matter.
  3. Offer hints or design options so the user can fix them — avoid dropping a full rewritten file unless asked.
