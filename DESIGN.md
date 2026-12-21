# Design System: NachUI

## 1. Visual Theme & Atmosphere

NachUI is a **quiet, soft minimalist** system. Pino, a deep pine green, carries the actions; the neutrals are pure gray, and hierarchy comes from contrast, type and spacing.

- **Pure light grays** in light mode: a white page (zero chroma) with light gray islands on it and white cards on the islands
- **Pure neutral grays** in dark mode (zero chroma), stepped so islands, cards and popovers stack clearly on a near-black page
- **Pino primary**: a deep pine green with near-white text in both modes, a step lighter in dark mode so it lifts off the page. Everything around it stays pure gray, so pine is the only accent color. On white it clears AA as text too (7.4:1), so links, active items and the focus ring use it directly. In dark mode the fill is too dark for text (3.5:1 on the page): accent text and the focus ring take a lighter pine. It stays darker and cooler than `success`, so an action never reads as a status. Unchecked checkboxes and radios take `border-interactive`, not `primary`
- **Precise corners** (base 0.5rem): controls are gently rounded, never pills, and surfaces step up one size at a time, with a small fixed scale described in section 4
- **Relief on every edge**: raised surfaces carry a thin light just inside their edge, sunk ones an inner shadow, so nothing reads as a flat cutout (section 4)
- **Soft, tokenized elevation** in both modes. Shadows are gentle in light mode and deeper in dark mode, where they do more of the work of separating surfaces
- **OKLCH everywhere**, so steps between tokens are perceptually even

It should feel professional and calm, closer to a well set printed page than to a dashboard.

## 2. Color Palette & Roles

All tokens live in `packages/ui/src/css/globals.css` as CSS variables on `:root` and `.dark`, and are mapped to Tailwind utilities through `@theme inline` (`--background` becomes `bg-background`, `text-background` and so on).

### Surfaces

| Token             | Light Mode             | Dark Mode              | Role                                                                 |
| ----------------- | ---------------------- | ---------------------- | -------------------------------------------------------------------- |
| **Background**    | `oklch(100% 0 0)`      | `oklch(13% 0 0)`       | Page canvas                                                          |
| **Foreground**    | `oklch(19% 0 0)`       | `oklch(97% 0 0)`       | Primary text, headings                                               |
| **Card**          | `oklch(100% 0 0)`      | `oklch(22.5% 0 0)`     | Primary containers, one step above an island                         |
| **Popover**       | `oklch(100% 0 0)`      | `oklch(25% 0 0)`       | Every floating surface: menus, popovers, toasts                      |
| **Surface Muted** | `oklch(96.2% 0 0)`     | `oklch(18.5% 0 0)`     | Islands: preview stages, doc panels, tiles, the `bg-hatch` fill      |
| **Well**          | `oklch(93% 0 0)`       | `oklch(16.5% 0 0)`     | Sunk tracks: tabs, toggles, sliders, switches and progress           |
| **Field**         | `oklch(97.5% 0 0)`     | `oklch(25.5% 0 0)`     | Fields: one step off the card, a touch lighter than it in dark mode  |
| **Inverse**       | `oklch(19% 0 0)`       | `oklch(97% 0 0)`       | High contrast fills that flip with the mode, like the default banner |
| **Overlay**       | `oklch(19% 0 0 / 0.5)` | `oklch(0% 0 0 / 0.72)` | Backdrop behind dialogs, sheets and drawers                          |

Each surface has a matching `*-foreground` token for text on it. In dark mode the surfaces step up in lightness: background 13%, surface muted 18.5%, card 22.5%, popover 25%. The site reads as islands floating on the page: an island is `surface-muted` with `shadow-xs` and no border, a card sits one step above it and code (`--code`, 94.5% light and 16% dark) one step below, so both read on an island in either mode. That ordering is why floating surfaces must use `bg-popover` and never `bg-background`: on a dark page a `bg-background` menu has no edge.

### Interactive Colors

| Token                  | Light Mode             | Dark Mode            | Role                                       |
| ---------------------- | ---------------------- | -------------------- | ------------------------------------------ |
| **Primary**            | `oklch(44% 0.095 162)` | `oklch(50% 0.1 162)` | Main buttons, checked controls             |
| **Primary Foreground** | `oklch(98.5% 0 0)`     | `oklch(98.5% 0 0)`   | Text on primary                            |
| **Secondary**          | `oklch(92.5% 0 0)`     | `oklch(30.5% 0 0)`   | Secondary buttons, chips                   |
| **Accent**             | `oklch(94% 0 0)`       | `oklch(30.5% 0 0)`   | Subtle hover and selected backgrounds      |
| **Muted**              | `oklch(91.5% 0 0)`     | `oklch(30.5% 0 0)`   | Item highlight in menus, tracks, skeletons |
| **Muted Foreground**   | `oklch(46% 0 0)`       | `oklch(76% 0 0)`     | Captions, placeholders, secondary text     |
| **Muted Strong**       | `oklch(36% 0 0)`       | `oklch(87% 0 0)`     | Long-form reading text                     |

### Lines and Focus

| Token                  | Light Mode             | Dark Mode             | Role                                                               |
| ---------------------- | ---------------------- | --------------------- | ------------------------------------------------------------------ |
| **Border**             | `oklch(88.5% 0 0)`     | `oklch(33.5% 0 0)`    | Default stroke on surfaces and dividers                            |
| **Border Interactive** | `oklch(60% 0 0)`       | `oklch(55% 0 0)`      | Hover and focus-within stroke on fields, scrollbar thumb           |
| **Input**              | `oklch(82% 0 0)`       | `oklch(37% 0 0)`      | Strokes of the few controls that keep one, active tab in dark mode |
| **Ring**               | `oklch(44% 0.095 162)` | `oklch(74% 0.12 162)` | Focus rings                                                        |
| **Rule**               | `oklch(88.5% 0 0)`     | `oklch(33.5% 0 0)`    | Editorial hairlines (`section-rule`, `rule-bleed`)                 |

### Feedback Colors

Each feedback hue (destructive, warning, success, info) comes as a set of five tokens:

- `--<name>` and `--<name>-foreground`: solid fill and the text on it, for buttons and badges
- `--<name>-text`: the hue tuned for text on a normal surface
- `--<name>-surface` and `--<name>-border`: tinted background and stroke for callouts, banners and toasts

| Hue             | Light solid              | Dark solid               |
| --------------- | ------------------------ | ------------------------ |
| **Destructive** | `oklch(53% 0.16 27.3)`   | `oklch(76% 0.15 22.2)`   |
| **Warning**     | `oklch(53% 0.108 90.4)`  | `oklch(83% 0.111 78.2)`  |
| **Success**     | `oklch(53% 0.156 135.6)` | `oklch(80% 0.118 148.9)` |
| **Info**        | `oklch(52% 0.115 234)`   | `oklch(82% 0.095 230)`   |

Info keeps the old sky blue on purpose: orange would read as a warning. Info is deliberately neutral in dark mode. Light solids sit at the same lightness so no state shouts louder than another.

### Code

`--code` is the code block background (`bg-code`). `--code-plain`, `--code-comment`, `--code-punctuation`, `--code-keyword`, `--code-string`, `--code-function`, `--code-number` and `--code-tag` color syntax tokens and reuse the feedback hues so highlighting stays in the same family.

### Theming

Tokens live in `packages/ui/tokens/themes/<theme>/{light,dark}.tokens.json` (DTCG format). `pnpm --filter @nachui/ui tokens` writes the blocks in `globals.css`, the stylesheet of every theme served by the API and the theme block of the installation guide, and `pnpm checks` fails when any of them is stale. There are five presets (`nachui`, the one this site uses, plus `default`, `google`, `microsoft` and `mr-robot`); `/themes` previews them and builds a custom one. Components only read tokens, so a theme never touches component code. Every theme must keep text pairs at WCAG AA in both modes; `scripts/theme-contrast.test.ts` checks it.

## 3. Typography Rules

Four font roles, all set by the host app through CSS variables:

- **Sans** `var(--font-sans)`: body text, UI labels, form elements. Body letter spacing is 0.
- **Heading** `var(--font-heading)`: every `h1` to `h6`.
- **Serif** `var(--font-serif)`: long-form reading text through `.prose-reading` (falls back to sans).
- **Mono** `var(--font-mono)`: code and the small `.section-label`.

This site sets Sans and Serif to Hanken Grotesk, Heading to Bricolage Grotesque and Mono to DM Mono. Headings carry weight so they never read thin:

- Page titles (`h1`, the landing hero, Studio screens): `font-semibold` at every size. Tight tracking, around `-0.03em`.
- Section headings (`h2`): `font-normal`.
- Small headings (`h3` to `h5`) and card or dialog titles: `font-medium`.
- Body text stays at `font-normal`; nothing under 16px goes below it.

Every role has one size per width on the site, shared by every page (phone 390 / tablet 768 / desktop 1440):

| Role                             | 390              | 768 | 1440 | Classes                                     |
| -------------------------------- | ---------------- | --- | ---- | ------------------------------------------- |
| Landing hero                     | 36               | 48  | 56   | `text-4xl md:text-5xl lg:text-[3.5rem]`     |
| Page title                       | 30               | 30  | 36   | `text-3xl leading-[1.1] lg:text-4xl`        |
| Page intro                       | 18               | 20  | 20   | `text-lg md:text-xl text-muted-strong`      |
| Docs `h2`                        | 20               | 24  | 24   | `text-xl md:text-2xl`                       |
| Docs `h3`, catalog section title | 18               | 18  | 18   | `text-lg font-medium`                       |
| Reading text                     | 16               | 17  | 17   | `text-base md:text-[17px]`                  |
| Controls and tables              | 16 (inputs) / 14 | 14  | 14   | `text-sm`, inputs `text-base md:text-sm`    |
| Code block                       | 13               | 13  | 13   | `text-[13px]`; inline code `text-[0.875em]` |
| Metadata and badges              | 12               | 12  | 12   | `text-xs`                                   |
| Section label                    | 11               | 11  | 11   | `.section-label`                            |

Nothing goes below 11px, no text size depends on `vh`, and a role never gets a one-off size on a single page.

All text uses `antialiased` rendering.

## 4. Component Stylings

### Radius Scale

The base is `--radius: 0.5rem`. Tailwind's radius utilities are derived from it:

| Utility       | Value                    | Use                                                                         |
| ------------- | ------------------------ | --------------------------------------------------------------------------- |
| `rounded-sm`  | `--radius * 0.66` (5px)  | Items inside a surface: menu items, tooltip                                 |
| `rounded-md`  | `--radius` (8px)         | Controls (button, input, select trigger), floating surfaces, toast, callout |
| `rounded-lg`  | `--radius * 1.33` (11px) | Primary containers: card, dialog                                            |
| `rounded-xl`  | `--radius * 1.66` (13px) | Outermost shells only: a standalone prompt input, the frame                 |
| `rounded-2xl` | `--radius * 2` (16px)    | Drawer and similar large sheets                                             |

At this base `rounded-md` is 8px on a 36px control, so buttons, inputs and select triggers read as precise, not as pills. Themes with a bigger base round them further; components never hardcode a shape.

The checkbox sits below the scale at `--radius * 0.33` (3px): at 16px wide, `rounded-sm` in a theme with a big base would read as a radio.

`rounded-full` is for avatars, dots, icon buttons and pills that are pills on purpose (the context chip, attachment chips). Nested elements are never rounder than the element that holds them. How much smaller depends on the gap between the two edges:

- Gap of 8px or less: outer radius minus the gap, so the curves run parallel. The active tab sits 3px inside its list and uses `calc(var(--radius-md) - 3px)`, so it stays parallel in every theme.
- Gap smaller than the outer radius: one step down the scale. A prompt input docked in a card or a chat panel is `rounded-md`; a confirmation inside a tool card is `rounded-md`.
- Gap equal to or larger than the outer radius: the corners no longer read together, so the inner element may repeat the step, never go above it. A card in the docs preview stage stays `rounded-lg`.

Segmented controls apply the first case: the tabs list and the toggle group are `rounded-md` with a 1px border and `p-0.5`, so the active tab and each toggle item use `rounded-[calc(var(--radius-md)-3px)]`. It follows the theme's base, so it stays concentric in every theme.

`rounded-xl` never sits inside a card. `rounded-full` is exempt from the rule.

### Elevation Scale

What sticks out can be pressed or floats; what is sunk can be filled in. `--elevation-xs` to `--elevation-lg` (`shadow-xs` to `shadow-lg`) are the raised side and all carry the same edge light. `--relief-fill`, `--relief-well` and `--relief-field` (`inset-shadow-xs`, `inset-shadow-sm` and `inset-shadow-field`) are the light on a solid fill, the inner shadow of a well and the 1px edge of a field. Use only these seven, never `shadow-xl`, `shadow-2xl` or arbitrary shadows. The names stay inside Tailwind's size scale so `tailwind-merge` can override them.

The edge light in dark mode is a 1px white line inside the edge: 13.5% at the top, 6.5% at the sides and less at the bottom, with a 3.5% ring outside so it reads as set in. In light mode it is a soft dark edge with a lip underneath. It is an inset shadow: a child with an opaque background that reaches the edge covers it, so card headers use a translucent fill (`bg-well/60`).

| Utility              | Use                                                                                                                            |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `shadow-xs`          | Surfaces that cast nothing: islands, secondary buttons, chips, badges, kbd                                                     |
| `shadow-sm`          | Cards and other in-flow containers, and inline controls that sit above their track, like the active tab pill                   |
| `shadow-md`          | Anchored floating surfaces: popover, hover card, dropdown and context menu, select content, navigation menu, toast             |
| `shadow-lg`          | Modal surfaces: dialog, sheet, drawer                                                                                          |
| `inset-shadow-xs`    | Solid fills: primary and destructive buttons, default badge, selected day, checked checkbox and radio                          |
| `inset-shadow-sm`    | Wells, with `bg-well`: tabs and toggle group tracks, slider, switch, progress. Code blocks and terminals use it on `bg-code`   |
| `inset-shadow-field` | Fields, with `bg-field`: input, textarea, select, combobox, number field, date picker, OTP slots, unchecked checkbox and radio |

Nothing draws a box with a border. A card or any other in-flow container is `bg-card` with `shadow-sm`, so it floats one step above the island it sits on. A border is only a rule: a divider between rows, the rail of a list, or the dashed outline of a drop target.

### Buttons & Interactive Elements

- **Shape**: `rounded-md`, not pill shaped. Icon-only round buttons opt into `rounded-full`.
- **Focus**: `focus-visible:ring-2 ring-ring` with `ring-offset-2`. Any offset ring must also set `ring-offset-background`, because Tailwind's default offset color is white and shows up as a halo in dark mode.
- **Hover**: background shifts to `muted`, `accent` or `primary/90` depending on the variant.
- **Disabled**: `opacity-40` and no pointer events.

### Floating Surfaces

Every surface anchored to a trigger shares one recipe: `bg-popover text-popover-foreground rounded-md shadow-md`, with no border: the edge light is part of the shadow.

- Menu-like containers (dropdown, context menu, select content, navigation menu) use `p-1`.
- Content-like containers (popover, hover card) use `p-4`.
- Menu items share `rounded-sm px-2 py-1.5 gap-2 text-sm` with a `bg-muted` highlight on hover and focus. Select keeps extra right padding for its check mark. Group labels use the same `px-2` so text lines up.
- Tooltips are the exception: an inverted `bg-foreground text-background` chip with `rounded-sm` and no shadow.

### Cards & Containers

- **Corner Radius**: `rounded-lg` for primary containers, smaller for anything nested
- **Background**: `bg-card`, no stroke
- **Shadow**: `shadow-sm`; see the elevation scale
- **Grid**: `--grid-color` for decorative grid overlays, and the `bg-hatch` utility for striped placeholder areas

### Inputs & Forms

- **Background**: `bg-field inset-shadow-field`, moving to `bg-field/60` on hover. Fields are not sunk: in light mode they sit one step off the card, in dark mode a touch lighter than it, so they never read as a hole
- **Border**: none; the 1px edge is the `inset-shadow-field` relief
- **Focus**: a 2px ring in `ring`, at about 3:1 against the page; invalid fields use the destructive hue instead
- **Invalid**: `aria-invalid` draws the 2px ring in destructive
- **Placeholder**: `muted-foreground`

### Scrollbars

- **Width**: 10px, with a 3px transparent border so the visible thumb is thinner and grows on hover
- **Track**: transparent in both modes
- **Thumb**: fully rounded, `--border-interactive` at 60%, solid on hover and `--muted-foreground` while dragging
- **Firefox**: `scrollbar-width: thin` with the same colors
- **Utility**: `.hide-scrollbar` for overflow areas that should scroll without a bar

## 5. Layout Principles

### Spacing & Rhythm

- **Radius**: one base value with a fixed scale, see section 4
- **Component Spacing**: Tailwind's default spacing scale; no custom spacing tokens
- **Page Frame**: `--frame-gutter` and `--frame-pad` grow with the viewport and drive `.page-frame`, `.rule-bleed` and `.bleed-x`
- **Scroll Behavior**: smooth scroll enabled globally

### Accessibility

- **Reduced Motion**: `prefers-reduced-motion: reduce` shortens CSS animations and transitions globally, and every animated component swaps to a fade (section 7)
- **Color Contrast**: foreground and background pairs are chosen to meet WCAG AA
- **Focus Indicators**: visible ring on every interactive element, with an offset that matches the page background
- **Scrollbar Safety**: `scrollbar-width: thin` fallback where `::-webkit-scrollbar` is not supported

### Dark Mode Strategy

- Both modes use pure gray neutrals; the two are tuned separately rather than inverted
- Surfaces get lighter as they rise (background, surface muted, card, popover), so depth reads even without shadows
- Shadows are stronger in dark mode and are still used, since a dark surface needs both a lighter fill and a shadow to lift
- Feedback colors get lighter and slightly less saturated in dark mode to stay readable

## 6. Icons

NachUI ships its own icon set in `packages/ui/src/icons`, one self-contained React component per file. It is optional: every component takes icons through props, so any library works. The set exists so the catalog, the docs and the demos read as one hand.

The style is rounded and a little chunky: a 2 stroke on a slightly smaller live area, big radii and few details, so an icon still reads at 16px and sits well next to rounded controls.

### Grid and stroke

- **Canvas**: 24 by 24 with a live area of 3..21. Stroke centerlines stay inside it, so the 2 stroke reaches 2..22 at most.
- **Keylines**: circle of radius 9, square of 16 (4..20), portrait 14 by 18, landscape 18 by 14. A shape picks the keyline that makes it weigh the same as the others.
- **Stroke**: 2, `stroke-linecap="round"`, `stroke-linejoin="round"`, `fill="none"`.
- **Corners**: no sharp corner anywhere. Radius 4 to 4.5 on containers 14 or wider, 2.5 to 3 on mid parts, 1 to 1.5 on small ones. Curves are fine where the form is organic.
- **Air**: at least 2 units of clear space between strokes (centerlines 4 apart). When a detail crowds at 16px it goes: a 3 by 3 grid becomes 2 by 2.
- **Families**: one chevron (`M10 7l5 5-5 5` and its rotations), one arrowhead, one circle for every circle plus glyph (`r="8"`), one rounded square for every square plus glyph (16 by 16, `rx="4.5"`), one page for every file.
- **Dots**: zero length paths (`M12 15h.01`), so they render as a round dot of the stroke width.
- **Color**: always `currentColor`. No gradients, no ids, no `<defs>`, no transforms.
- **Primitives**: only `path`, `circle`, `rect`, `line`, `polyline`. Compound shapes stay separate elements so they can be animated later.
- **Optical alignment**: arrows, play and similar asymmetric shapes are centered by visual weight, not by bounding box.

### Filled twins

Some icons have a solid twin in a sibling file, `<name>-filled.tsx` (`HomeFilledIcon`), for active and selected states: the current page in a menu, a toggled favorite, a checked status. Use the outline at rest and swap to the twin when the state turns on, never both at once.

- The root sets `fill="currentColor"` and `stroke="currentColor"` at width 2, so the same outer path gives the same silhouette as the outline.
- Inner details become holes of one `<path fill-rule="evenodd">`. The stroke eats 1 unit on each hole edge, so holes are drawn 1 unit larger than they show. Holes never touch each other or come closer than 1.5 to the edge.
- Open strokes outside the body (a lock shackle, a bell clapper) stay as their own path with `fill="none"`, the only child attribute the twins allow.

### Component contract

- Exported as `<Name>Icon` from `packages/ui/src/icons/<name>.tsx`, kebab-case file, no shared base component and no imports besides React.
- Props: `size` (default 24, sets width and height), `strokeWidth` (default 2), plus every `SVGProps`. `aria-hidden` is on by default; pass `aria-label` and `aria-hidden={false}` when the icon carries meaning alone.
- No comments in the file: the source is shown verbatim on the catalog page and installed by the CLI as `icons/<name>`.
- Variants come as sibling files (`home-filled.tsx`), never as a `variant` prop, so each file stays a single drawing.
- Components that inline an icon copy the drawing from the set as it is, with the same `strokeWidth` default, so a component and the set never disagree.

The test in `packages/ui/src/icons/icons.test.tsx` enforces the contract, and `apps/web/src/features/icons/lib/icons.ts` holds the category and tags of every icon for the Icons docs page (`/docs/elements/icons`).

## 7. Motion

Every animation in NachUI is made of the same material: springy, a little playful, never sloppy. The vocabulary lives in `packages/ui/src/lib/motion.ts` and the installation guide has the reader create it next to `cn.ts`; components import it as `../lib/motion` and never define their own springs.

### One physics

- **Three springs, no more**: `snappy` (550 / 22 / 0.6) for hover, press and toggles; `smooth` (380 / 24 / 0.8) for panels, menus and collapsibles; `gentle` (200 / 20 / 1) for large surfaces like dialogs and drawers. All three are underdamped on purpose: things overshoot their target a touch and settle back, which is what reads as friendly. The overshoot is small and quick, one visible bounce and done.
- **State changes use springs, never durations.** Springs are interruptible: opening and closing mid flight continues from the current position with its velocity. Fixed durations are reserved for opacity and for loops.
- **Nothing longer than 0.3s** on anything the user is waiting for.
- **CSS transitions borrow the snappy spring.** A hover or press written in CSS, where motion would be overkill, uses `ease-snappy` with `duration-360`: `--ease-snappy` in `globals.css` is `springs.snappy` sampled into `linear()`, and `motion.test.ts` keeps the two in step. Never write a `cubic-bezier` of your own.

### Depth of field

Things arrive by popping into focus and leave by shrinking out of it: `blur(6px)` and `scale(0.85)` on entry, springing past full size and settling; `scale(0.92)` with a lighter `blur(4px)` on exit. Blur only ever appears during a transition, never at rest, and never on text that is being read. This is the library's signature and it is applied everywhere something appears or disappears.

### Asymmetry

Exits are faster than entries, roughly 60% of the time. What arrives deserves attention; what leaves should not get in the way. `floatingVariants` and `collapse` encode this: spring in, short tween out.

### Origin

Anything that opens from a trigger opens from the trigger: `floatingOrigin[side]` sets `transform-origin` toward it, and `floatingVariants[side]` starts the element a few pixels closer to it. Tooltip, popover, hover card, dropdown and context menu share exactly this behaviour.

### Arrival

The AI elements change while you watch them, so what changes is what moves. `packages/ui/src/lib/arrival.ts` holds the rules and four CSS animations in `globals.css` carry them:

- **`arrive`** (0.42s): a message, an attachment, a source or a tool card that shows up after the first render pops into focus, the same depth of field as a popover, with one short overshoot. Lists wrap their children in `Arrivals` and items ask `useArrival()`.
- **`token`** (0.22s): streamed text. `StreamText` fades each new word in from a 4px blur.
- **`status`** (0.28s): a status icon that just changed. `useChanged(status)` gates it, so the spinner hands over to the check.
- **`roll`** (0.38s): a counter that just changed. `Roll` slides the new value up into place.
- **Height follows content**: collapsible bodies grow with `useAutoHeight()` when something is added inside them, under the same exception that lets collapsibles animate `height`.

Nothing here runs on page load. What was already on screen at the first render stays still; only what arrives or changes afterwards animates. These are CSS keyframes instead of springs because they play once on mount and are never interrupted.

### Press

`whileTap={tap}` with `springs.snappy`: `scale(0.94)`, a real squish, and a spring back that overshoots. This is where the library feels most like a toy, and that is the point: a control should feel good to press.

### Reduced motion

Every animated component checks `useReducedMotion()` and swaps to `reveal` (a short opacity fade) or `still`. Motion is never removed entirely, so state changes stay legible.

### Not allowed

- Bounce that keeps going. One overshoot is character; two is a wobble. If a spring visibly oscillates more than once, raise its damping.
- Animating `width`, `top` or `left`. Only `transform`, `opacity` and `filter`; `height` on collapsibles is the one justified exception.
- Stagger without a cap. `cascade` is for lists of up to ten items at 35ms apart.

## 8. Technical Notes

- **Color Space**: OKLCH for perceptually even color steps
- **CSS Variables**: raw tokens on `:root` and `.dark`, exposed to Tailwind as `--color-*`, `--radius-*` and `--shadow-*`
- **Tailwind v4**: no config file; `@theme inline` maps the CSS variables to utility classes, and `dark:` is a custom variant on `.dark`
- **Source Path**: components scanned from `../../../../packages/ui/src/**/*.{js,ts,jsx,tsx,mdx}`
