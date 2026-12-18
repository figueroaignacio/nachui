---
title: Architecture
description: How architecture documents are written
owner: figueroaignacio
version: "1.7"
updated: "2026-12-08"
source: spec/foundations/architecture/README.md@1.23
---

Architecture says **how the product is built and run**. What it is and what it must do live in the
domain and the modules; a technical choice with options is an `ADR` in `decisions/`.

A product with screens draws its [screen map](screen-map.md) here before any PRD: its modules are cut from it
([`ARCH-30`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/screens.md)).

**Started.** The workspace is written; the rest of the system is next ([`ENT-02`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/domain/foundation.md)).

| Document | ID | Holds |
|---|---|---|
| [Workspace](workspace.md) | `ARCH-01` | The apps and packages, what each holds and its name |
| [Screen map](screen-map.md) | — | Section, screen, module, tabs, permission, and where each role lands |

## How an architecture document is written

| Rule | Why |
|---|---|
| One subject per document, titled by what it explains | Two subjects in one file is what goes over budget |
| A diagram at the C4 level that fits: context, container or component | The reader knows how deep it goes |
| Every `NFR` it answers is cited by ID | A search by the ID finds it |
| The area's document ends with its **decisions table**: one row per local decision, with what was discarded, status and date ([decisions](../../decisions/README.md#where-an-architecture-decision-goes)) | The implementing session starts with every decision, and nobody reopens what is closed |
| The reason for a choice is in its `ADR` or its row; the document states what holds | [`RULE-02`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/rules/writing.md#rule-02) |
| Budget: 2,000 tokens | [`RULE-04`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/rules/writing.md#rule-04) |
