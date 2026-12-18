---
title: Artifacts
description: Every artifact of an OpenPEDD project — what it defines, where it lives, who writes it and how
owner: figueroaignacio
version: "1.4"
updated: "2026-12-03"
source: spec/foundations/artifacts.md@2.1
---

Every kind of artifact a project has, in one table. **Each one defines one thing, and only that.**
How each is written in detail lives in the guide of its folder (*How* column).

## The spec: what governs

| Artifact | Defines | Lives in | ID | Written by | Budget | How |
|---|---|---|---|---|---|---|
| Business document | What we decided about the product as a business: problem, audience, pricing, north star | `foundations/business/` | `BIZ-nn` | `specify` | 2,000 | [Business](business/README.md) |
| Market document (optional) | What we measured outside, with its survey date | `foundations/market/` | `MKT-nn` | `specify` | 2,000 | [Market](https://github.com/openpedd/openpedd/blob/main/spec/foundations/market/README.md) |
| Marketing document (optional) | How the product speaks to people who do not know it yet: messages, channels, the rules of each format | `foundations/marketing/` | `MKG-nn` | `specify` | 2,000 | [Marketing](https://github.com/openpedd/openpedd/blob/main/spec/foundations/marketing/README.md) |
| Entity | What a concept is: fields, states, transitions | `foundations/domain/` | `ENT-nn` | `specify` | 2,000 | [Domain](domain/index.md) |
| Rule | What every module or document must follow | `foundations/rules/` | `RULE-nn` | `specify` | 2,000 per file | [Rules](rules/README.md) |
| Glossary | What each thing is called, in code and on screen | `foundations/glossary.md` | — | `specify` | 4,000 | [Glossary](glossary.md) |
| Other foundations | Business map, brand, voice, security, quality, integrations, pipeline, tracking plan, test data | `foundations/<name>/` | `PRC` · `SEC` · `INT` · `EVT` | `specify` | 2,000 | [`ENT-02`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/domain/foundation.md) |
| Architecture document | How the product is built and run | `foundations/architecture/` | `ARCH-nn` | `architect` | 2,000 | [Architecture](architecture/README.md) |
| PRD | What a module does: frame, flows, functional and non-functional requirements, criteria, permissions | `modules/<module>/` | `FR` · `NFR` · `AC` | `specify` | 4,000 | [Modules](../modules/README.md) |
| Decision | The answer to a question, and why | `decisions/` | `DEC-nn` | `specify` · `verify` | 1,000 | [Decisions](../decisions/README.md) |
| Architecture decision | A technical choice: context, options, decision, consequences | `decisions/` | `ADR-nn` | `architect` | 1,000 | [Decisions](../decisions/README.md) |

## What does not govern yet

| Artifact | Defines | Lives in | ID | Written by | How |
|---|---|---|---|---|---|
| Question | Something to decide | `open/questions.md` | `Q-nn` | Any stage | [Open](../open/README.md) |
| Idea | Something loose, without a decision | `open/ideas.md` | — | Anyone | [Open](../open/README.md) |
| Roadmap | What comes next, in order | `open/roadmap.md` | — | `specify` | [Open](../open/README.md) |
| Risks | What may stop the project: risks, assumptions, dependencies and issues | `open/risks.md` | `RSK-nn` | `specify` | [Open](https://github.com/openpedd/openpedd/blob/main/spec/open/README.md#risks) |

## Records: what happened

Git and the change's pull request are the record: who changed what, when and why
([`DEC-49`](https://github.com/openpedd/openpedd/blob/main/spec/decisions/DEC-49-lean-records.md)).

| Artifact | Records | Lives in | ID | Written by | How |
|---|---|---|---|---|---|
| Change | One unit of work: one branch, one pull request, its definition | `changes/<CHG>/definition.md` | `CHG-nnn` | `specify` | [`ENT-06`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/domain/change.md) |
| Research study | One study with people: its question, method, participants by ID, tasks, metrics and findings with their evidence; recordings and consent stay outside | `changes/<CHG>/research/` | — | `design` | [`ARCH-26`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/research.md) |
| Detected stack | The technologies in the code, each with the file that proves it | `.pedd/stack.json` | — | The CLI | [`DEC-12`](https://github.com/openpedd/openpedd/blob/main/spec/decisions/DEC-12-stack-derived.md) |
| Install manifest | Each file the framework installed, and its hash | `.pedd/manifest.json` | — | The CLI | [workspace](https://github.com/openpedd/openpedd/blob/main/spec/modules/workspace/prd.md) |
| Human time | The messages each person typed, by step, never their text | `.pedd/trace/` | — | The CLI | [`ENT-23`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/domain/trace-event.md#human-time) |
| Project views | Every view of the spec as a map, and its loose items: `views.json` and its page. Generated, never edited | `.pedd/view/` | — | The CLI (`pedd view`), or the Cloud | [`ARCH-22`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/views.md) |

## Derived artifacts: produced from the spec

| Artifact | Comes from | Lives in | Produced by | Anchor |
|---|---|---|---|---|
| Mockup | `FR` | The code, on the change branch | `design` | `@spec`, like code |
| Test | `AC` · contract | The code | `build`, red before the code | The criterion ID in the test name |
| Code | `FR` · `NFR` | The code | `build` | `@spec` |
| Pull request | The change | The code host, to the base | `specify` opens it, `verify` closes it | Its **Spec** section: every spec edit of the change |

**Each criterion has a test named with its ID**; `pedd check` fails on one that has none. The Help Center,
API Reference, Walkthroughs and Release Notes come with the optional `publish`
([publish](https://github.com/openpedd/openpedd/blob/main/spec/modules/publish/prd.md)).
