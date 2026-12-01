---
name: Joey's Log
description: A kawaii poodle notebook for a family's shared walks.
colors:
  cream-paper: '#fbf4e9'
  raised-cream: '#fffcf6'
  sunken-cream: '#f2e6d3'
  cocoa-ink: '#33231a'
  cocoa-soft: '#5c4535'
  cocoa-muted: '#8a7360'
  poodle-brown: '#a9713f'
  poodle-deep: '#8a5626'
  on-brand: '#fff9f1'
  brand-soft: '#f7e3c8'
  line: '#eadcc8'
  line-strong: '#d9c6ac'
  pee-amber: '#b06a12'
  poop-cocoa: '#7a4a2a'
  live-green: '#3e8a64'
  danger-coral: '#b8463a'
  peach: '#ffd8c0'
  mint: '#ccebdc'
  butter: '#fbe7a6'
  sakura: '#ffd3dc'
  sky: '#d3e6f8'
  joey-fur: '#c08552'
  joey-fur-deep: '#9c6538'
  joey-cream: '#fbebd8'
  joey-ink: '#3a271a'
  joey-blush: '#f2a49b'
typography:
  display:
    fontFamily: 'Rubik, ui-sans-serif, system-ui, sans-serif'
    fontSize: '3rem'
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: '-0.02em'
  title:
    fontFamily: 'Rubik, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1.5rem'
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: '-0.015em'
  body:
    fontFamily: 'Rubik, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1rem'
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: '0em'
  label:
    fontFamily: 'Rubik, ui-sans-serif, system-ui, sans-serif'
    fontSize: '0.8125rem'
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: '0em'
rounded:
  control: '1rem'
  card: '1.5rem'
  full: '9999px'
spacing:
  xs: '4px'
  sm: '8px'
  md: '16px'
  lg: '24px'
  xl: '32px'
components:
  button-primary:
    backgroundColor: '{colors.poodle-deep}'
    textColor: '{colors.on-brand}'
    rounded: '{rounded.card}'
    padding: '0 20px'
    height: '76px'
  button-primary-hover:
    backgroundColor: '{colors.poodle-deep}'
  button-secondary:
    backgroundColor: '{colors.raised-cream}'
    textColor: '{colors.cocoa-ink}'
    rounded: '{rounded.card}'
    padding: '0 20px'
    height: '68px'
  card:
    backgroundColor: '{colors.raised-cream}'
    textColor: '{colors.cocoa-ink}'
    rounded: '{rounded.card}'
    padding: '16px'
  input:
    backgroundColor: '{colors.raised-cream}'
    textColor: '{colors.cocoa-ink}'
    rounded: '{rounded.control}'
    padding: '0 12px'
    height: '44px'
  chip:
    backgroundColor: '{colors.brand-soft}'
    textColor: '{colors.cocoa-soft}'
    rounded: '{rounded.full}'
    padding: '2px 10px'
---

# Design System: Joey's Log

## Overview

**Creative North Star: "The Poodle's Notebook"**

A warm paper notebook that Joey himself doodled in. The world is kawaii, but it
is a working notebook first: cream paper, cocoa ink, soft pastel stickers, and a
toy poodle whose pose tells you what is happening. The walk stage is the page you
open to; the day's entries are the pages underneath. Nothing is glossy, glassy
or corporate — the material is paper, felt and a little fur.

The interface has one authored moment: Joey changes pose when the state changes.
Idle, he sits by the door; when the walk starts he trots with the timer; a
finished walk makes him hop; a walk that logged nothing gets a sheepish look; a
find at home gets a curious tilt. The rest of the motion is small and physical:
a tail wag, a soft rise when the stage arrives, a paw stamp when a comment is
sent. It is never confetti.

The density is generous but not airy for its own sake. The glance is large and
flat, the stage is one raised card, the entries are compact rows. On a phone the
stage owns the first screen; on a desktop the stage and the walk book sit side
by side, stage on the reading side (right in RTL).

**Key Characteristics:**

- Warm cream ground, poodle-brown ink, pastel support colours.
- One rounded typeface (Rubik) at a wide weight range; heavy display, plain body.
- Joey drawn from tokens, used as the state indicator, not decoration.
- Flat glance; one raised stage; compact entry cards.
- RTL-native layout with isolated LTR numerals.
- Soft shadows, generous rounding, no sharp corners or hard outlines.

## Colors

A warm, edible palette: cream paper, cocoa ink, poodle brown, and four pastels
used as stickers rather than fields.

### Primary

- **Poodle Brown** (#a9713f): the brand anchor, the stage's primary action, the
  active navigation line, the Joey drawing. In dark mode it lifts to #d79a5f.
- **Poodle Deep** (#8a5626): the primary button fill and any brown text that must
  clear AA on cream. Dark mode #e7b07a, used as a light button with dark ink.

### Secondary

- **Pee Amber** (#b06a12): the pee result only — icon, chart series, badge tint.
  Dark mode #f0b45e.
- **Poop Cocoa** (#7a4a2a): the poop result only. Dark mode #cf9a6e.
- **Live Green** (#3e8a64): the running walk, successful saves, "sent" stamps.
  Dark mode #7ac79e.

### Tertiary

- **Peach** (#ffd8c0), **Mint** (#ccebdc), **Butter** (#fbe7a6), **Sakura**
  (#ffd3dc), **Sky** (#d3e6f8): sticker tints behind icons, result badges,
  comment tallies and small celebrations. They are never full-page backgrounds
  and never carry text on their own.

### Neutral

- **Cream Paper** (#fbf4e9): the page ground in light mode.
- **Raised Cream** (#fffcf6): the stage, cards, inputs.
- **Sunken Cream** (#f2e6d3): quiet bands, disabled tracks, the "nothing" badge.
- **Cocoa Ink** (#33231a): primary text.
- **Cocoa Soft** (#5c4535): secondary text.
- **Cocoa Muted** (#8a7360): metadata, captions, labels.
- **Line** (#eadcc8) / **Line Strong** (#d9c6ac): borders and dividers.

Dark mode is a cocoa night: ground #1d150f, raised #2a1e15, sunken #150f0a, ink
#f8eedf, muted #b09a84, lines #3d2c1e / #503b28. The same tokens flip; no
component carries a `dark:` variant.

### Named Rules

**The Two Data Colours Rule.** Amber is pee, cocoa is poop, and nothing else may
use those hues for meaning. A pastel may tint a badge, but the result icon keeps
its data colour.

**The Joey Has His Own Palette Rule.** Joey is drawn from `--color-joey-*`, never
from brand or data colours. His fur, cream muzzle, ink nose and blush stay
recognisably Joey in both modes.

## Typography

**Display Font:** Rubik (with system sans fallback)
**Body Font:** Rubik (same family)
**Label Font:** Rubik

**Character:** One Hebrew-first family with a real heavy weight. Display moments
are big and soft; body text is plain and open. There is no second typeface —
contrast comes from weight and size, not from a pairing.

### Hierarchy

- **Display** (800, clamp 2rem–3rem, 1.05): the glance's "how long since" and the
  running timer. The largest thing on the screen, tabular numerals.
- **Headline** (800, 1.5rem, 1.2): page titles and the running walk's name.
- **Title** (800, 1.125–1.25rem, 1.2): card titles, result names, section
  headings.
- **Body** (400–500, 0.9375–1rem, 1.5): comments, descriptions, form hints.
- **Label** (700, 0.8125rem, 1.3): section labels, metadata, pills. Hebrew has no
  uppercase; labels are bold and quiet, never tracked out.

### Named Rules

**The One Family Rule.** Rubik everywhere. A second family is a redesign, not a
styling choice.

**The Big Number Rule.** The interval and the timer are display type with
`font-variant-numeric: tabular-nums` and `unicode-bidi: isolate`; they must not
jitter or reorder inside a Hebrew sentence.

## Layout

Mobile-first, one column. The home is a single stage (glance, Joey, two actions)
followed by today's walk book. The bottom navigation is fixed: בית, יומן, הגדרות;
the logging screens hide it and provide a back link. At 1024px the home becomes a
two-column grid — stage in the first (right) column, walk book in the second —
with the stage sticky while the book scrolls. Content maxes at 64rem; the phone
gutters are 20px, the stage's internal padding 16px, and the rhythm is 4 / 8 /
16 / 24 / 32px. Primary actions are 68–76px tall; every interactive target is at
least 44px. Numbers inside Hebrew sentences are isolated LTR; all spacing uses
logical properties (`ps`, `pe`, `ms`, `me`, `start`, `end`).

## Elevation & Depth

Paper on a table. The page is flat; the stage and entry cards are raised with a
soft, warm shadow and a 1px line. The glance is deliberately flat — no card, no
border, no raised surface — so it reads as the stage's voice rather than another
widget. Depth is not used for hierarchy inside a card; it marks what is a
container and what is a state.

### Shadow Vocabulary

- **card** (`0 1px 0 rgb(51 35 26 / 0.04), 0 12px 26px -20px rgb(51 35 26 / 0.42)`):
  the stage and entry cards.
- **pop** (`0 2px 0 rgb(51 35 26 / 0.05), 0 24px 44px -24px rgb(51 35 26 / 0.5)`):
  toasts and live notification banners.
- **sticker** (`0 3px 0 rgb(51 35 26 / 0.09)`): small pills, the Joey sticker,
  secondary buttons.

### Named Rules

**The Flat Glance Rule.** The interval and its result line have no card, border or
shadow. If it needs a container to be understood, the composition is wrong.

## Shapes

Generous and soft: cards at 24px, controls at 16px, pills fully round. Borders are
1px and warm; no hard black outlines, no glass, no sharp 0px corners. The poodle's
silhouette sets the form language — round head, drooping oval ears, a pom-pom tail,
a topknot of overlapping circles. Icons are drawn with the same rounded joins. A
"sticker" is a pastel rounded square or circle behind an icon, with a small solid
shadow; it is the only decoration allowed to overlap a card edge.

## Components

### Buttons

- **Shape:** cards and primary buttons at 24px, secondary at 24px, small actions
  at full round.
- **Primary:** poodle-deep fill, on-brand text, 76px tall, 20px inline padding,
  icon in a translucent white circle. Hover brightens, active scales to 0.99.
- **Secondary:** raised cream with a strong line, 68px tall. Hover tints to
  brand-soft; it is a peer to the primary in size, not a footnote.
- **Ghost / Link:** cocoa-muted text, no fill; hover to ink or a sunken tint.
  Destructive text uses danger-coral and always asks or offers undo.

### Chips

- **Style:** fully round, 11px bold, pastel tint (mint for comments, butter for
  walk state) or sunken for neutral. No border.
- **State:** a chip is a label, never the only affordance; tappable chips get a
  44px hit area around them.

### Cards / Containers

- **Corner Style:** 24px.
- **Background:** raised cream in light, raised cocoa in dark.
- **Shadow Strategy:** card shadow at rest; pop only for overlays.
- **Border:** 1px line.
- **Internal Padding:** 12–16px; the stage 16px with 16px gaps.

### Inputs / Fields

- **Style:** raised cream, 1px line-strong, 16px radius, 44px minimum height,
  right-aligned text in RTL.
- **Focus:** border shifts to poodle-deep plus a 2px outline offset by 2px.
- **Error / Disabled:** danger-coral text under the field; disabled controls drop
  to 35% opacity but keep their shape.

### Navigation

Fixed bottom bar, raised cream, 1px top line. Three items — בית, יומן, הגדרות —
each a 64px column with a 23px drawn icon and an 11px bold label. Active: cocoa
ink plus a 3px poodle-brown line at the top of the item; inactive: muted. The
logging screens hide the bar and use a back link instead.

### Signature: The Walk Stage

The stage is the product. Idle, it holds the flat glance, Joey sitting, the
primary "יוצאים לטיול" (76px), the peer "מצאנו בבית" (68px), and a quiet link to
add a past entry. Running, the same card becomes the live walk: a live timer in
display type, Joey trotting, two result toggles that can be un-tapped, an
always-visible comment field with a paw-stamp confirmation, and "סיום ושמירה" /
"ביטול". Joey's pose is the state; the card does not change shape, it changes
character.

### Signature: Joey

One SVG, five poses, drawn from `--color-joey-*`. `idle` sits, `walking` trots with
motion lines, `happy` closes his eyes with sparkles, `sheepish` looks away with a
sweat drop, `find` tilts his head with a sparkle. The tail wags and the walk bobs
only when the component is animated; dense rows and empty states use still poses.
The same head, reduced to a mark, is the app icon and the header sticker.

### Signature: Entry Card

A compact row: a 44px result sticker, the result name, the walker/duration/place
metadata, a comment-count pill, and the time. A walk expands in place to show its
comment thread and the correction actions; a find at home has a direct edit
column. The expanded panel uses a 2px start border per comment, never chat
bubbles.

## Do's and Don'ts

### Do:

- **Do** keep the glance flat: no card, no border, no shadow.
- **Do** draw every icon and Joey from tokens so both themes work from one asset.
- **Do** keep the primary action at 68–76px and every target at 44px or more.
- **Do** use logical properties and isolate numbers for RTL.
- **Do** let Joey's pose carry the walk state; change his pose before adding a
  badge.
- **Do** confirm a walk discard; offer undo for a deleted entry or comment.
- **Do** verify contrast of every pastel-on-cream and cream-on-brown pair in both
  modes.

### Don't:

- **Don't** add a second typeface, a serif, or an uppercase tracked label; Hebrew
  has no uppercase and the tracking looks foreign.
- **Don't** use emoji as icons or as illustration.
- **Don't** put statistics in the navigation; they live behind Settings.
- **Don't** draw chat bubbles; comments are a thread inside a walk.
- **Don't** use the data colours (amber, cocoa) for decoration or brand.
- **Don't** cover the working stage with gradients, patterns, or a mascot
  illustration larger than the actions.
- **Don't** split the difference with the old "warm paper utility" world: the
  poodle notebook is the replacement, not a skin over the old layout.
