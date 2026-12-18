---
title: Open questions
description: What is still to be decided. Each closes only with a DEC
owner: figueroaignacio
version: "1.1"
updated: "2026-12-18"
source: spec/open/questions.md
---

Each question closes only with a new `DEC` that names it ([`RULE-08`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/rules/writing.md#rule-08)).

| # | Question | Proposal | Blocks |
|---|---|---|---|
| Q-01 | Studio, the CLI and the API show English strings written in the code, while the docs site reads every string from `en` and `es` messages ([`DEC-21`](https://github.com/openpedd/openpedd/blob/main/spec/decisions/DEC-21-i18n-from-day-one.md)). Which of them move to message keys, and do they share a `packages/i18n`? | Studio first, with next-intl as the site has it, its messages in `packages/i18n` beside the site's. The CLI and the API next, English only until a person asks for Spanish | A Spanish Studio; a `packages/i18n` |
