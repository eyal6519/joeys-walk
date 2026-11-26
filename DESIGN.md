---
name: Joey's Log
description: A warm, daylight household log for one toy poodle's walks and potty breaks.
colors:
  surface: "#f5f2ec"
  surface-sunken: "#ece7dc"
  surface-raised: "#ffffff"
  ink: "#241c15"
  ink-soft: "#4c4136"
  ink-muted: "#6f6252"
  brand: "#a9713f"
  brand-strong: "#8a5626"
  brand-soft: "#f0e4d4"
  line: "#e6dfd2"
  line-strong: "#d3c8b6"
  pee: "#a96f16"
  poop: "#6b4526"
  live: "#2f6b4f"
  success: "#3f7d57"
  danger: "#b5432f"
typography:
  display:
    fontFamily: "Bricolage Grotesque, Hanken Grotesk, system-ui, sans-serif"
    fontSize: "3.25rem"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Bricolage Grotesque, Hanken Grotesk, system-ui, sans-serif"
    fontSize: "1.625rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Hanken Grotesk, system-ui, -apple-system, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 700
    letterSpacing: "0.14em"
  caption:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 600
    letterSpacing: "0.14em"
rounded:
  card: "1.25rem"
  control: "0.875rem"
  pill: "999px"
spacing:
  xs: "0.375rem"
  sm: "0.625rem"
  md: "0.75rem"
  lg: "1.5rem"
  page: "1.25rem"
components:
  button-primary:
    backgroundColor: "{colors.brand-strong}"
    textColor: "#ffffff"
    rounded: "{rounded.control}"
    padding: "0 1.25rem"
    height: "3rem"
  button-secondary:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 1.25rem"
    height: "3rem"
  card:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "1.25rem"
  action-tile:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0.75rem"
    height: "4.25rem"
---

## Overview

Joey's Log is a **task app for one household**, used one-handed, outdoors, in
daylight and after dark. The visitor's success is a job done: answering "when did
Joey last go?" at a glance, then logging a find or a walk in a couple of taps.

This is an **Operate** surface. Brand lives in precise details — a committed
palette, real type, drawn icons, and one deliberate moment — never in decoration
over the working screen. The design's ambition is expressed as clarity, warmth and
restraint.

The world is a warm household log kept in daylight: paper, espresso ink, a single
brown brand, and two data colours that carry meaning (pee, poop). Everything else
is a standard control the user already knows how to use.

## Colors

- **Brand** (`brand` `#a9713f`, `brand-strong` `#8a5626`, `brand-soft` `#f0e4d4`):
  the poodle-brown identity. `brand-strong` is the only value used for text and
  primary fills because it clears contrast on the warm ground; `brand` is for
  larger marks and accents; `brand-soft` fills selected and highlight states.
- **Ink** (`ink`, `ink-soft`, `ink-muted`): a warm espresso scale, never pure
  black. `ink-muted` is the quietest text that still clears 4.5:1 on `surface`.
- **Ground** (`surface`, `surface-sunken`, `surface-raised`): warm paper, a sunken
  track for segmented controls, and white cards for the reading layer.
- **Data** (`pee` amber `#a96f16`, `poop` umber `#6b4526`): the two potty results
  own these colours everywhere — icons, chips, the stats chart — so the same fact
  reads the same across the app.
- **Live** (`live` `#2f6b4f`): an in-progress walk and its timer. The only green,
  so green always means "happening now".
- **State** (`success`, `danger`): reserved for confirmation and failure, plus
  `line` / `line-strong` for borders and rules.

Dark mode redefines the same token names under `prefers-color-scheme: dark`, so
no component carries `dark:` variants and every surface adapts at once.

## Typography

Two self-hosted families, no hosted stylesheet at runtime:

- **Bricolage Grotesque** (`display`) is the voice: the big interval figure, page
  titles, the wordmark. It is set tight (`-0.02em` to `-0.03em`) and heavy (800).
- **Hanken Grotesk** (`body`, `label`, `caption`) is the workhorse: all body copy and
  controls, the uppercase `label` (0.14em tracking, 700) used for section headers and
  field labels, and the smaller uppercase `caption` (0.14em, 600) for the quietest
  annotations such as nav labels.

Numbers that can change while the user watches — the interval, the walk timer,
counts — are set with `font-variant-numeric: tabular-nums` so digits do not jump.
The type scale is deliberate and small: display (3.25rem), title (1.625rem), body
(1rem), label (0.8125rem), caption (0.6875rem). Components use one of these five
steps; a one-off size means the step is missing, not the scale.

## Layout

- Single column on phones, `max-width: 42rem`, `1.25rem` page gutter,
  `1.5rem` between major blocks. Content sits above a fixed bottom navigation.
- The dashboard uses the room it is given: at ≥1024px it widens to `64rem` and
  splits into two columns — the glance answer and quick log on the left, today's
  list on the right. The left column stays in view while the list scrolls. The
  other screens stay narrow.
- **Mobile-first and thumb-first.** Primary actions are full-width rows at least
  68px tall; the bottom nav is reachable by either thumb; the logging screens
  hide the nav to keep the task focused.
- Density is comfortable, not dense: the home screen is three blocks — the glance
  answer, the quick log, today's list.

## Elevation & Depth

Depth is warm and soft, from two tokens rather than ad-hoc shadows:
`shadow-card` for resting surfaces (a hairline plus a wide low shadow) and
`shadow-pop` for floating layers like toasts. Borders (`line`, `line-strong`) do
most of the structural work; shadows only lift.

## Shapes

- `rounded.card` (1.25rem) for cards and the hero; `rounded.control` (0.875rem)
  for buttons, tiles, inputs and list rows; `rounded.pill` for badges and chips.
- Icon containers are `0.7rem`–`0.9rem` rounded squares; the brand mark sits in a
  rounded square beside its heading, never as a lone tile above it.
- Icons are one drawn set (24px, 1.75 stroke, round caps/joins, `currentColor`).
  Emoji are never used as interface icons.

## Components

- **LastPottyCard** — the glance: a sentence heading ("Joey last went 2h 14m
  ago") with the interval in tabular display type, then the result, place/walker
  and time. When a newer walk logged nothing, one quiet line explains it ("Last
  walk 40m ago · nothing this time"). There is no day rule and no count row; the
  counts live on Stats.
- **QuickLog** — one container with two full-width rows: Found at home and Start a
  walk. The walk row becomes the live **WalkTimerPanel** — timer, log pee/poop,
  finish, discard — while a walk is running. A quiet "Add a past entry" link below
  handles anything that already happened.
- **Segmented** — a single segmented track for mutually exclusive choices (walk
  vs. found; stats period). The active segment is raised; the rest are quiet.
- **ChoiceGroup** — native radios styled as selectable tiles (potty result, place,
  walker). Keyboard and screen-reader behaviour is the platform's.
- **LogItem** — one entry: a potty-tinted icon badge, what and where, the time.
  Tapping opens the edit screen.
- **Button** — `primary` (brand-strong fill), `secondary` (raised with a border),
  `danger`, `ghost`; `0.98` press scale, never a bounce.

## Do's and Don'ts

- **Do** keep the two quick-log rows one tap from the home screen and reachable
  by one thumb.
- **Do** make the newest entry and the glance agree; explain a walk that logged
  nothing in one quiet line.
- **Do** use `pee` / `poop` / `live` colours for their one meaning every time.
- **Do** keep offline writes fire-and-forget and surface failures as toasts.
- **Don't** add analytics the family did not ask for; stats stay simple counts
  and one chart.
- **Don't** put brand chrome, gradients, or themed ornament over a working screen.
- **Don't** introduce emoji as icons, a second accent hue, or colours that fight
  the warm ground.
- **Don't** ship a light-mode-only colour; every token has a dark counterpart.
