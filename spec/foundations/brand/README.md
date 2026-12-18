---
title: Brand System
description: What the product's screens are made of — its palette, scales, tokens, catalog and patterns
owner: figueroaignacio
version: "1.6"
updated: "2026-12-18"
source: spec/foundations/brand/README.md@1.6
---

**The Brand System holds what a product's screens are made of** ([`ENT-02`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/domain/foundation.md)):
its palette, its scales, its tokens, its catalog of components and its patterns. It is filled by the
branding change, before a product's first screens, from the `Brand Guidelines` ([guidelines.md](guidelines.md)) and what the code already uses
([design](https://github.com/openpedd/openpedd/blob/main/spec/modules/design/system.md#when-each-runs)). **The values are the
product's; how each part is built and checked is the framework's** ([`DEC-38`](https://github.com/openpedd/openpedd/blob/main/spec/decisions/DEC-38-design-foundations.md)).
The tokens themselves live in code, in `packages/ui`, with its **`DESIGN.md`**, what an agent reads first;
this folder holds what was decided and why ([`DEC-52`](https://github.com/openpedd/openpedd/blob/main/spec/decisions/DEC-52-brand-before-prds.md)).

It is the [Design System](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/items/design-system.md) item of a definition, right after the brand: built from the client's brand,
made in the branding change, or `pending` on purpose, which its frontmatter's `status` says.

**Written in the code today.** NachUI is its own design system: the visual rules are in [`DESIGN.md`](../../../DESIGN.md), the DTCG tokens in `packages/ui/tokens/`, the catalog in `packages/ui/src` with a story per demo in `apps/storybook`. The branding change writes here, part by part, the decision and its reason, linking those files ([`ENT-02`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/domain/foundation.md)).

## What it declares

| Part | Declares | Checked by |
|---|---|---|
| **Identity** | The logo and its files (light, dark, one colour, the icon), clear space and smallest size; three words of personality; the direction picked and the ones discarded, with a screenshot each | Review; the logo is the client's or a designer's, never a model's drawing |
| **Palette** | A ramp per hue and per theme, dark tuned apart; the job of each step (backgrounds, component states, borders, solid fill, text); the status ramps; the data-visualization palettes, if the product shows data | `token-contrast --ramps`: no step back; each role's step reads as its job |
| **Roles** | The semantic tokens code reads (`color.text.muted` → `gray.11`), each with its "on" color, per theme; **the pairs that meet on screen**, as a table of text or mark, what it sits on, and the ratio it needs | `token-contrast --pairs` on that table, `--fail`: every pair in every theme |
| **Type** | Families, the scale (five to seven sizes), weights, line heights, tabular figures | `scan-styles` census: no size outside the scale |
| **Space** | The scale, and its names by use: inset, squish, stretch, stack, inline | `scan-styles` census: no value outside the scale |
| **Sizes** | One control height per size, shared by every control; icon sizes per text size; radii, nested as the outer minus the gap; focus ring width, offset and color | The sweep's targets and keyboard walk; `token-contrast` for the focus |
| **Surfaces and motion** | Elevations, the border color, durations and easings, layers | `scan-styles`: no raw shadow, z-index or duration; nothing animates a layout property or `all`; a reduced-motion guard ([`RULE-35`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/rules/interface.md#rule-35)) |
| **Widths** | The breakpoints a screen is checked at; the reading line; how wide each kind of input is | The sweep, at each width |
| **Themes and density** | Light and dark, comfortable and compact, as modes of the same tokens | The sweep, in each theme |
| **Catalog** | Every reusable piece: a story per state, when to use it and when not, its status (`experimental`, `stable`, `deprecated` with its replacement) | `scan-pieces --list`; the stories' tests with axe |
| **Patterns** | How the product does each recurring thing once: filters, empty states, toasts, settings, confirmations | The audit, side by side |
| **Screen anatomy** | The regions of a screen (header or island, summary, actions, filters, list, dock, bottom bar), what goes in each on a phone and a desktop, and how each loads; each named by `data-pedd-region` | The sweep: holds still, against the design ([`ARCH-28`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/stability-checks.md)) |
| **Version** | `packages/ui`'s version and changelog | Review |

## How it is written

| Rule | Why |
|---|---|
| Each part says the decision and its reason in one line; the values are in the token files, linked, not copied. `DESIGN.md`'s values are regenerated from the tokens each time they change | Two copies of a value drift ([`RULE-01`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/rules/writing.md#rule-01)) |
| A new token, piece or pattern is added on the change's branch, saying why none of the existing fits, and listed in the PR's `Spec` section | [`RULE-33`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/rules/interface.md#rule-33) |
| Every rule added after the first version names the correction it came from | A rule nobody can trace is a candidate to drop |
| Budget: 2,000 tokens per file; a file per part beyond it | [`RULE-04`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/rules/writing.md#rule-04) |
