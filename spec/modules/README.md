---
title: Modules
description: How a module and its PRDs are written
owner: figueroaignacio
version: "1.7"
updated: "2026-12-16"
source: spec/modules/README.md@2.2
---

Each folder here is a [`Module`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/domain/module.md): a part of the product that
stands on its own. Its PRDs live inside it: `prd.md` first, and more PRDs by topic when it goes over
budget (`modules/<module>/<topic>.md`).

**Empty.** No module is defined yet.

| Module | Code | PRDs |
|---|---|---|

## The sections of a PRD, in order

Six sections, two more only when they apply ([`DEC-46`](https://github.com/openpedd/openpedd/blob/main/spec/decisions/DEC-46-lean-definition.md)).

| Section | Holds | Rule |
|---|---|---|
| Frontmatter | `title`, `description`, `owner`, `version`, `updated`, `status` | `status` is moved by a stage ([`RULE-18`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/rules/cycle.md#rule-18)) |
| Frame | Who, what triggers it, in what state it ends, the job the user hires it for; then a `Success metric` row (`baseline` · `target` · `review date` · the event that measures it) and `Out of scope` | One paragraph, one row, one list; `Out of scope` is the only text in the negative |
| Flows | One `### F<n> · <name>` per flow, with a table `Step` · `Role` · `Does`; then the alternate and exception flows in one table `Flow` · `From` · `If` · `What changes` · `Ends in`, `From` the step they leave (`F1.3`), `Ends in` a state or the step they return to. A step whose `Does` names another flow (`F2`, or `organizations F1`) **includes** it. Under its heading a flow may name its [piece kind](https://github.com/openpedd/openpedd/blob/main/spec/foundations/domain/trace-event.md#pieces), `Piece: form.compound`, and hold a `#### Sequence` in Mermaid when [the map of a definition](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/definition-map.md#when-a-diagram-is-drawn) says | Each flow ends in a known state |
| Functional requirements | A table `ID` · `Requirement` · `Flows` · `Criteria` · `Status` | [`ENT-03`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/domain/requirement.md); a requirement no flow carries is loose ([`RULE-27`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/rules/writing.md#rule-27)) |
| Non-functional requirements | A table `ID` · `Quality` · `Requirement` · `Verified by` · `Status`. `Quality`: performance, availability, security, privacy, audit, accessibility or compatibility; `Requirement` with its number (*p95 under 800 ms with 50 users at once*); `Verified by`: a test, a load test, a monitor or a fitness function | Only what is this module's, or tighter than `Quality Standards`; a system-wide quality is cited there (`NFR-SYS-nn`), never copied |
| Acceptance criteria | `Given / When / Then`, at least one per `FR`, and one per `NFR` verified by a test | [`ENT-04`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/domain/acceptance-criterion.md); each one names a test ([`DEC-48`](https://github.com/openpedd/openpedd/blob/main/spec/decisions/DEC-48-lean-cycle.md)) |
| Permissions | A matrix: `Action`, then one column per role; each cell `yes`, `group`, `own` or `no` | Roles and actions from `Roles & Permissions` ([`ENT-02`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/domain/foundation.md#tables-the-views-read)) |
| Contracts | Input, output, errors of each action. **Only when** the module has an API or an integration | [`ENT-05`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/domain/contract.md) |
| Variations | Flags, plans, A/B tests where it behaves differently. **Only when** one exists | — |

The transitions a flow touches are drawn by the `prd` view from the entity's `Transitions`; screens,
their copy and the test data live in the mockup and the seed, in code.

## Rules for a PRD

| Rule | Why |
|---|---|
| An entity or a cross-module rule found while writing goes to the foundations | [`RULE-01`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/rules/writing.md#rule-01) |
| Every `FR` has at least one criterion | A requirement without a case is not testable |
| A number that governs is written once: here, or in Business if the whole product uses it | One thing, one place |
| Budget 4,000 tokens; split by topic beyond it | [`RULE-04`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/rules/writing.md#rule-04) |
