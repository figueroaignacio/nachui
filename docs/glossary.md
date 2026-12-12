# Glossary

One thing, one word, on every surface: the docs site, the component defaults, Studio, the CLI, the MCP server and the API messages. When a word on screen is not here, add it here first. The voice rules live on the Writing page (`/docs/guidelines/writing`); this file only says what things are called.

## Names

| The thing                                             | Use                                                                     | Not                                   |
| ----------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------- |
| A file you copy from the catalog                      | component                                                               | piece, primitive, item                |
| The AI family of the catalog                          | AI element, only as the family name ("AI Elements")                     |                                       |
| A group of the catalog                                | the nav's names: Components, AI Elements, Layout, Hybrids, Icons        | family, section                       |
| A gallery tile                                        | example                                                                 | composition                           |
| A whole page to copy, like login or pricing           | brick                                                                   | layout, section                       |
| What you type to name a component                     | name ("button") and full name ("ui/button")                             | slug, bare name, qualified slug       |
| Packages from npm a component needs                   | npm packages                                                            | dependencies                          |
| `lib/cn.ts` and other files several components import | shared files                                                            | registry files, helpers, dependencies |
| NachUI Studio                                         | Studio, with no article; "NachUI Studio" on first mention and in titles | the Studio                            |
| What Studio lists                                     | project (it renders a screen and keeps versions)                        | screen                                |
| Studio's daily unit                                   | generation                                                              | message, a bare count                 |
| A version that fails its checks                       | has errors                                                              | preview error, needs a fix            |
| Starting a session                                    | sign in; "Continue with GitHub" on the OAuth button                     | login, log in                         |
| Giving Studio repository access                       | connect repositories                                                    | connect GitHub                        |
| GitHub objects                                        | repository, pull request                                                | repo, PR                              |
| States of a step                                      | Pending, Running, Done, Failed ("Queued" only inside Queue)             | Completed, In progress, Waiting       |
| What an assistant writes                              | answer                                                                  | response                              |

Component names are proper nouns and keep their capitals: Alert Dialog, Date Picker, Prompt Input. Everything else is sentence case.

## Verbs

| Verb    | Means                                | Example                                                 |
| ------- | ------------------------------------ | ------------------------------------------------------- |
| Add     | Put a component into your project    | `npx nachui add button`                                 |
| Install | npm packages only                    | "Install motion with pnpm?"                             |
| Delete  | Gone, and it can't be undone         | "Delete account"                                        |
| Remove  | Take out of a place; it still exists | "Remove report.pdf"                                     |
| Replace | Put the new version over yours       | "Replace src/lib/cn.ts?" (the flag stays `--overwrite`) |
| Clear   | Empty fields, search or filters      | "Clear filters"                                         |
| Cancel  | Stop and keep nothing of it          |                                                         |
| Select  | Choose, with any input               | never "click"                                           |

## Spanish

Voseo rioplatense in every sentence ("Probá de nuevo", "Copiá el archivo"), buttons and labels in infinitive ("Copiar", "Reintentar"). "IA" in prose, "AI Elements" as the family name. A typo is an "errata".
