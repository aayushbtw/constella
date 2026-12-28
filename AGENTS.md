<!-- intent-skills:start -->

## Skill Loading

Before editing files for a substantial task:

- Run `vp dlx @tanstack/intent@latest list` from the workspace root to see available local skills.
- If a listed skill matches the task, run `vp dlx @tanstack/intent@latest load <package>#<skill>` before changing files.
- Use the loaded `SKILL.md` guidance while making the change.
- Monorepos: when working across packages, run the skill check from the workspace root and prefer the local skill for the package being changed.
- Multiple matches: prefer the most specific local skill for the package or concern you are changing; load additional skills only when the task spans multiple packages or concerns.

<!-- intent-skills:end -->

## Where decisions live

Read the one that fits before changing things, and record new decisions in it, not in another:

- **`DESIGN.md`:** how it looks and moves. Personality, conflict order, never-list, review checklist, and an index of `docs/design/*.md` (color, type, space, surfaces, states, motion, components, site). Read the index, then only the topic file the task touches.
- **`docs/ARCHITECTURE.md`:** how it's built. Stack, workspace, registry items, component API and composition, token rules, theme wiring.
- **`docs/DOCS.md`:** how to write the docs pages in `apps/site/content`.
- **`docs/MARKETING.md`:** what we say about it. Positioning, tagline options, each claim with its proof, and the tweet knowledge base. A claim enters only with a path that proves it; adding or removing a lint rule updates its Proof table.

`docs/ARCHITECTURE.md` is long. List its headings with `rg -n '^## ' docs/ARCHITECTURE.md`, then `Read` only the section the task touches, with `offset` and `limit`.

## Workflow

- Land: `pr`. A small tweak, like a typo or a one-line doc fix, lands on `main`.
- Before code: `packages/ui/src/components/tanstack/chart.tsx`: `vp dlx @tanstack/intent@latest load @tanstack/charts#design-a-chart --path`; `packages/ui/src/components/tanstack/data-table.tsx`: `vp dlx @tanstack/intent@latest load @tanstack/react-table#getting-started --path`; `packages/ui/src/components/tanstack/data-table.tsx`: `vp dlx @tanstack/intent@latest load @tanstack/table-core#core --path`; `packages/ui/src/components/ai/markdown.tsx`: `vp dlx @tanstack/intent@latest load @tanstack/markdown#react-rendering --path`; `apps/site/src/routes/`: `vp dlx @tanstack/intent@latest load @tanstack/router-core#router-core/data-loading --path`; `apps/site/src/routes/`: `vp dlx @tanstack/intent@latest load @tanstack/start-client-core#start-core/server-functions --path`.
- Review also checks: `DESIGN.md`, the `docs/design/` files the change touches, `docs/ARCHITECTURE.md`, and that no demo fakes a missing component.

## Dependencies first

Before building a component, list every component it and its docs examples use (read shadcn's page for it: Slider needs Label and Tooltip, Tooltip needs Kbd, Label needs Checkbox, Checkbox needs Field). If any is missing, stop and build those first, bottom-up. Never fake a missing one in a demo with a native element or hand-rolled styles.

## ui-sdk

This branch ports Constella from Base UI to ui-sdk; every component is ported and phase 6 makes the AI and TanStack parts agent-ready. Status, branch and PR rules and the unit checklist are in `docs/ui-sdk-migration.md`; read it first. Before using ui-sdk, follow the `ui-sdk` skill in `.agents/skills/`, and read `packages/ui/node_modules/@ui-sdk/react/docs/llms.txt`. To build a new component, also search `docs/core.md` there by heading (it's over 300 KB) and read `docs/rendering.md` next to it. Don't import `@ui-sdk/core/web.css`: Constella's StyleX styles are the look. It's a second theme keyed on the same `data-slot` names, with global `a`, `code`, `kbd` and `hr` rules and a focus `outline` on every `[data-slot]`, so it styles whatever ours leaves unset.

## Motion skills

Load these from `.agents/skills/` at these points, every time:

- **Writing or changing any transition, keyframe or `:active`/hover motion:** `emil-design-eng`. Add `apple-design` when it's a gesture, drag, sheet or spring.
- **A component is done, before committing:** `find-animation-opportunities` on it, then apply what fits `docs/design/motion.md`.
- **Motion across several components:** `improve-animations` for the audit.
- **The user describes an effect without naming it:** `animation-vocabulary` to get the term before building.

<!-- BEGIN @tanstack/oracles (template 4) -->

## Oracle tests

This repository tests its design with `@tanstack/oracles`. An oracle captures the code's design as laws and enforces them against an independent model. Work oracle first, production second.

**Who owns what.** The laws belong to the people who maintain this repository: what the code promises, the authority for each promise, and its limits. Propose a law, but do not adopt or change one without their approval. The production code that the oracles own is yours. Whenever you change it, do a good job, not a minimal or lazy one: the fast, small, elegant version, as an optimizing compiler for the oracle would write it. Anything that keeps every oracle passing is allowed, so a big refactor is fine when it makes the code better; the oracle is the review. Keep it in proportion to the task: improve the code the work touches, and when you see a larger win elsewhere, offer it instead of turning the task into a long optimization project.

**How the work goes.**

- **Probe first.** Before you propose anything, call the real code with small scripts and show what they print. Every law and every finding comes with a probe that can be rerun.
- **Propose the laws, then build only the approved ones.** Each law is a "For every …" sentence with where its promise is written: the docs, a test, or a maintainer's decision. A question nobody has decided is fine: state it as a limit.
- **Red first, like TDD, but the oracle goes red.** A bug becomes a law and a history that fail on the unchanged code. Then fix production at once, and show the run going green.
- **Never weaken or quarantine an oracle:** no skip, no `test.fails`, no loosened expectation, no switch that turns a check off.
- **Build the strongest model the laws need.** Compare every observable result they speak about. The model states the rule a user relies on, never the code's algorithm, even when the docs describe that algorithm. Give each law a calibration: a wrong answer the check must reject.
- **Run the oracles only through the gap check, never Vitest alone.** It prints each test file's result first, then each gap as it is judged, and ends with one `oracle-gaps: done` line. A run can take minutes: start it in the background with output to a log at a path of its own (never a fixed path under `/tmp`), and read the new lines every few seconds, acting on a failure first. Stop a run only by the process ID you recorded, never by name.
- **Green is not done.** A gap is a change to the owned code that no law notices. There are no equivalent mutants: never call one equivalent. Widen the histories or the check until the oracle sees it, and keep going until a bug or a design question turns up.
- **Report classes of bugs:** the rule broken, and the measured share of generated inputs that break it. Never call one minor.

**Skills.**

- To explore an area of the code (or the whole repository), find where an oracle would help, or propose a new one, read `node_modules/@tanstack/oracles/skills/oracles-explore/SKILL.md` in full and follow it.
- Before you create or change an oracle, or change production code that an oracle owns, read `node_modules/@tanstack/oracles/skills/oracles-design/SKILL.md` in full and follow it.
- Before you review oracle work, read `node_modules/@tanstack/oracles/skills/oracles-review/SKILL.md` in full.
- Before you act on review findings, read `node_modules/@tanstack/oracles/skills/oracles-evaluate-review/SKILL.md` full.
- Lint: not available for `*.oracle.ts` here. `vite.config.ts` keeps them out of oxlint, whose ultracite presets report about 180 findings in them that fight the library's style (`import fc from "fast-check"`, casts in the models). The oracle lint preset, `@tanstack/eslint-plugin-oracles`, needs ESLint with `@typescript-eslint/parser`, which doesn't support TypeScript 7 yet. The `vitest.oracle.config.ts` files are linted.
- Typecheck each oracle file after you edit it (Vitest strips types without checking them).
- Oracle files: `apps/site/src/**/*.oracle.ts`, `packages/ui/{src,scripts}/**/*.oracle.ts`. Gap check: `vpr test:oracles` runs both packages and exits nonzero on a failing oracle or any gap. One package: `vp exec oracle-gaps --package apps/site --config vitest.oracle.config.ts --source src/lib/negotiation.ts --seed 42` (or `--package packages/ui --config vitest.oracle.config.ts --source scripts/pins.ts --seed 42`).

<!-- END @tanstack/oracles -->
