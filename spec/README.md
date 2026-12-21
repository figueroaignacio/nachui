---
title: Spec
description: The specification of this product, and the order to read it in
owner: figueroaignacio
version: "1.3"
updated: "2026-12-18"
source: spec/README.md
---

# Spec

The specification of **NachUI**: the single source of truth, and everything derived from it (code,
mockups, tests, API Reference, Help Center, tasks) knows whether it is still up to date. It follows
the format of [OpenPEDD](https://github.com/openpedd/openpedd).

The hierarchy is **Product → Module → PRD → Requirement** ([`ENT-20`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/domain/product.md)).
Every kind of artifact, what it defines and how it is written, is in
[**Artifacts**](foundations/artifacts.md). The 18 items and 2 records a product is defined with, in four parts, what
each answers and where it lives, are in [**The map of a definition**](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/definition-map.md).

## What defines this product, in order

Start at the top: each item is built on the ones it needs first. Its file is created when the item starts, and
`pedd check` warns when one is written before what it needs. A **record** is dated and never changes; one that does
not apply says so, with its reason. `/specify-interview` asks them in this order.

| # | Item | Part | Answers | Needs first | Goes in |
|---|---|---|---|---|---|
| 1 | [Goal](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/items/goal.md) | Business | Why it exists, for whom, how far it goes and what it must achieve | — | `foundations/business/` |
| 2 | [Roles](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/items/roles.md) | Business | Which functions there are, and what each answers for | Goal | `foundations/roles-and-permissions.md`, its `Roles` |
| — | [Initial Assessment](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/items/initial-assessment.md) · record | Business | How the work was done before the project | Goal · Roles | `foundations/business-map/initial-assessment.md` |
| 3 | [Processes](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/items/processes.md) | Business | How the work is done, by whom, and with what result | Goal · Roles | `foundations/business-map/processes.md` |
| 4 | [Glossary](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/items/glossary.md) | Domain | What each thing is called, on screen and in code | Processes | [`foundations/glossary.md`](foundations/glossary.md) |
| 5 | [Rules](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/items/rules.md) | Domain | What always holds, and what happens when it does not | Processes · Glossary | [`foundations/rules/`](foundations/rules/README.md) |
| 6 | [Entities](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/items/entities.md) | Domain | What is kept, and the states each thing goes through | Processes · Glossary · Rules | [`foundations/domain/`](foundations/domain/index.md) |
| 7 | [General Requirements](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/items/general-requirements.md) | Product | How well it must perform, and how that is measured | Goal · Roles · Processes | `foundations/quality-standards.md` |
| 8 | [Brand](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/items/brand.md) | Product | How it is recognized and how it speaks | Goal | [`foundations/brand/guidelines.md`](foundations/brand/guidelines.md) |
| 9 | [Design System](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/items/design-system.md) | Product | Which pieces every screen is built with | Brand | [`foundations/brand/README.md`](foundations/brand/README.md) |
| 10 | [Modules](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/items/modules.md) | Product | Which areas there are, and what each owns | Processes · Entities | [`modules/README.md`](modules/README.md) |
| 11 | [Screens and Navigation](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/items/screens-and-navigation.md) | Product | What each role opens, and how it gets there | Roles · Processes · Entities · Modules | [`foundations/architecture/screen-map.md`](foundations/architecture/screen-map.md) |
| 12 | [Permissions](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/items/permissions.md) | Product | Who may do what, on which rows | Roles · Processes · Modules · Screens and Navigation | `foundations/roles-and-permissions.md`, its `Permissions` |
| 13 | [System](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/items/system.md) | Architecture | Which blocks there are, and how they connect | Goal · Processes · General Requirements · Modules | [`foundations/architecture/`](foundations/architecture/README.md) |
| 14 | [Environments](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/items/environments.md) | Architecture | Which copies there are, where each runs, and how it recovers | Goal · General Requirements · System | `foundations/delivery-pipeline.md` |
| 15 | [Authentication](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/items/authentication.md) | Architecture | How each person gets in, through each access point | Roles · System · Environments | `foundations/security-policy.md` |
| 16 | [PRD](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/items/prd.md) | Product | What the system does for each purpose, and how it is proved | Processes · Rules · Entities · General Requirements · Design System · Modules · Screens and Navigation · Permissions | `modules/<module>/prd.md` |
| 17 | [Data](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/items/data.md) | Architecture | Whose each row is, and what protects it | Entities · Permissions · Environments · PRD | The schema in the code; `foundations/security-policy.md`, its `Tables` |
| 18 | [Integrations](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/items/integrations.md) | Architecture | Who it connects with, and what is exchanged | Processes · System | `foundations/integrations.md` |
| — | [Seed Data](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/items/seed-data.md) · record | Architecture | What is brought in from before, and who validates it | Initial Assessment · Entities · Data | Nowhere yet |

## Reading order

| # | Where | What it holds | IDs |
|---|---|---|---|
| 1 | [`foundations/business/`](foundations/business/README.md) | What we decided: the problem, the audience, pricing, the north star | `BIZ-nn` |
| 2 | [`foundations/domain/`](foundations/domain/index.md) | Every concept the product is made of, defined once | `ENT-nn` |
| 3 | [`foundations/glossary.md`](foundations/glossary.md) | What each thing is called, and names no longer used | — |
| 4 | [`foundations/rules/`](foundations/rules/README.md) | Rules that apply to every module and every document | `RULE-nn` |
| 5 | [`foundations/architecture/`](foundations/architecture/README.md) | How it is built | `ARCH-nn` |
| 6 | [`modules/`](modules/README.md) | One folder per module, with its PRDs | `FR-<MOD>-nn` · `NFR-<MOD>-nn` |
| 7 | [`decisions/`](decisions/README.md) | Closed questions | `DEC-nn` · `ADR-nn` |
| 8 | [`open/`](open/README.md) | Questions, ideas and roadmap: what does not govern yet | `Q-nn` |
| — | `changes/` | The definition of each change in flight; its history is git | `CHG-nnn` |
