---
title: Glossary
description: What each thing is called, and the names no longer used
owner: figueroaignacio
version: "1.1"
updated: "2026-12-18"
source: spec/foundations/glossary.md
---

Every name used in the product, with the one way to write it, in code and on screen: the docs site, the
component defaults, Studio, the CLI, the MCP server and the API messages. Definitions live in the
domain; this page only names ([`RULE-01`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/rules/writing.md#rule-01)).
When a word on screen is not here, add it here first. The voice lives on the Writing page
(`/docs/guidelines/writing`).

`Name` is the name in code, in English. Each locale of `locales` in `workspace.yaml` has a column,
headed by its code, with what a person reads on screen; one left empty shows the name
([`DEC-33`](https://github.com/openpedd/openpedd/blob/main/spec/decisions/DEC-33-names-per-locale.md)).

## Names

| Name | Is | Defined in | en | es |
|---|---|---|---|---|
| component | A file a person copies from the catalog. Its name is a proper noun and keeps its capitals: Alert Dialog, Date Picker | — | component | componente |
| ai element | A component of the AI family; only as the family name | — | AI Elements | AI Elements |
| family | A group of the catalog, named as the nav names it: Components, AI Elements, Layout, Hybrids, Icons | `packages/ui/families.json` | Components, AI Elements, Layout, Hybrids, Icons | Componentes, AI Elements, Layout, Hybrids, Íconos |
| example | A gallery tile | — | example | ejemplo |
| brick | A whole page to copy, like login or pricing | — | brick | brick |
| name | What a person types to name a component, `button`; its full name adds the family, `ui/button` | — | name, full name | nombre, nombre completo |
| npm package | A package from npm a component needs | — | npm package | paquete de npm |
| shared file | `lib/cn.ts` and other files several components import | — | shared file | archivo compartido |
| studio | NachUI Studio, with no article; "NachUI Studio" on first mention and in titles | — | Studio | Studio |
| project | What Studio lists: it renders a screen and keeps versions | `studio_projects` | project | proyecto |
| generation | Studio's daily unit | `studio_usage` | generation | generación |
| has errors | A version that fails its checks | — | has errors | tiene errores |
| sign in | Starting a session; "Continue with GitHub" on the OAuth button | — | sign in | iniciar sesión |
| connect repositories | Giving Studio access to repositories | — | connect repositories | conectar repositorios |
| repository | A GitHub repository | — | repository | repositorio |
| pull request | A GitHub pull request | — | pull request | pull request |
| step state | The state of a step: Pending, Running, Done, Failed; "Queued" only inside Queue | — | Pending, Running, Done, Failed | Pendiente, En curso, Hecho, Falló |
| answer | What an assistant writes | — | answer | respuesta |

## Verbs

| Name | Means | en | es |
|---|---|---|---|
| add | Put a component into a project: `npx nachui add button` | Add | Agregar |
| install | npm packages only: "Install motion with pnpm?" | Install | Instalar |
| delete | Gone, and it cannot be undone | Delete | Eliminar |
| remove | Take out of a place; it still exists | Remove | Quitar |
| replace | Put the new version over the person's; the flag stays `--overwrite` | Replace | Reemplazar |
| clear | Empty fields, search or filters | Clear | Limpiar |
| cancel | Stop and keep nothing of it | Cancel | Cancelar |
| select | Choose, with any input | Select | Seleccionar |

Spanish uses voseo rioplatense in every sentence ("Probá de nuevo"), and buttons and labels in the
infinitive ("Copiar"). "IA" in prose, "AI Elements" as the family name. A typo is an "errata".

## Names no longer used

| Old name | Now |
|---|---|
| piece, primitive, item | component. OpenPEDD's skills say *piece* for a catalog piece: in NachUI that is a component |
| composition | example |
| layout, section (for a whole page) | brick |
| slug, bare name, qualified slug | name, full name |
| dependencies (from npm) | npm package |
| registry files, helpers | shared file |
| the Studio | studio |
| screen (in Studio) | project |
| message (as Studio's unit) | generation |
| preview error, needs a fix | has errors |
| login, log in | sign in |
| connect GitHub | connect repositories |
| repo, PR | repository, pull request |
| Completed, In progress, Waiting | step state |
| response | answer |
| click | select |
