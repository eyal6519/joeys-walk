# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

A Hebrew-speaking family of three to five people who live with Joey, a toy
poodle — plus an occasional sitter or dog-walker who joins through an invite
link. They share one household and one log. The app is used on a phone,
one-handed, often outdoors with no signal, at the exact moment something
happens. Hebrew is the primary language; the interface is written in Hebrew and
laid out right-to-left, not translated after the fact.

## Product Purpose

Joey's Log replaces the family WhatsApp group's potty reports with a record
shaped like the thing being reported: **the walk**.

A walk starts the moment someone leaves, so every caregiver sees the same walk
running. During it they tap pee or poop, and they write the free-text comments
that used to go to the group — "he met a dog friend", "he saw a big dog and
refused to go", "he ate something weird". When the walk ends it keeps its
duration, its result, and its thread of comments. The one question that matters
in the moment — **when did he last go?** — is answered flatly at the top of the
stage.

A find at home is the second action, not an afterthought: it is one tap from the
stage and keeps its place in the household's own list. Statistics exist but are
secondary; they live in Settings and earn their keep at the vet. The product is
successful when the family stops using the group for potty reports, because the
walk already tells the story.

## Positioning

The gap between the last event and now, shared across every caregiver and
available offline — with the walk itself as the record, not a row in a list. A
group chat has the immediacy but no shape; a notes app has a shape but only for
one person. Joey's Log gives the family a live walk that any caregiver can read
and add to from their own phone, in the park, with no signal, and that still
reads as a complete story weeks later.

## Operating Context

- The walk is started as someone is leaving and finished when they get back, so
  it must survive a locked phone, a backgrounded tab and a dead zone.
- Comments are typed outdoors, one-handed, often mid-walk; the input is always
  visible on the running walk and sends with one action.
- A comment is the reason behind a result, not a separate diary: "nothing this
  time, because a big dog scared him" is more useful than either fact alone.
- Only one walk runs at a time. Starting a walk makes it visible to every
  caregiver; discarding it is confirmed because it drops the timer and its
  entries.
- Finds at home happen between walks and must stay one tap away.
- Notifications are how the family feels the app without opening it: live
  in-app updates and browser notifications while the app is open. True
  closed-app push is planned phase B and is recorded in BACKLOG.
- The vet visit is where the stats earn their keep: counts per day, longest gap
  between potty events, and a breakdown per caregiver.
- Local development runs entirely in test mode against the Firebase emulators
  (`npm start`); production is a static PWA on Firebase Hosting.

## Capabilities and Constraints

- One primary object: **the walk** (`status: active | done`), with a result of
  pee / poop / both / neither, a walker, a start time, an optional duration and
  a thread of timestamped comments. A walk is created when it starts and closed
  when it is finished.
- One secondary object: **the find at home** (result plus a place from the
  household's list or free text). Home finds are always `done`.
- Comments are free text, attached to a walk, authored, editable and deletable;
  they never float outside a walk. A legacy single `note` field is preserved and
  shown, but new free text is a comment.
- Single dog today. The domain model, copy and brand are written for Joey and
  are not currently multi-dog.
- Hebrew only, with `lang="he"` and `dir="rtl"` at the root. There is no English
  toggle; a sitter who does not read Hebrew can still report with icons.
- Static export (`output: 'export'`) is a hard constraint: no SSR, no server
  code, no dynamic route segments for records (detail views are addressed by
  query string), and `rewrites` / `redirects` / `headers` live in
  `firebase.json` rather than Next config.
- There is intentionally no custom API layer; Firestore Security Rules are the
  single trust boundary. Writes are fire-and-forget by design, queued offline,
  and surface failures through toasts with an undo where a delete is reversible.
- Offline is mandatory: the Firestore persistent local cache is enabled at
  startup, and a hand-written service worker serves the offline shell.
- The household, places and log live in Firestore; Firebase Auth is Google
  popup plus email magic link. The app runs on Firebase's free Spark plan, which
  is why closed-app push is not in this phase.
- The logs listener is capped at 1500 documents, so History and Stats only see
  those. This is a known limit, not a design intent.
- Statistics are deliberately not in the navigation; they live behind Settings.

## Brand Commitments

- Name: **היומן של ג'ואי** ("Joey's Log"), short name **ג'ואי**. The dog is Joey,
  a toy poodle, and the product is named after him.
- The visual world is **kawaii poodle notebook**: warm cream paper, poodle-brown
  ink, soft pastel stickers, and Joey himself as the interface. His pose is the
  walk's state (idle, walking, happy, sheepish, find); he is not a mascot in a
  corner.
- The family liked the original warm brown; it stays the anchor. Brand is
  `#a9713f` light / `#d79a5f` dark, with peach, mint, butter, sakura and sky as
  support. Tokens live in `apps/web/src/app/globals.css`,
  `packages/shared/src/site-config.ts` and `scripts/generate-icons.mjs`.
- Type is **Rubik** (Hebrew and Latin), one family differentiated by weight and
  size; display moments are heavy, not a second typeface.
- Voice is warm, short and specific to Joey. The Hebrew tagline is
  "כל טיול. כל עניין." Icons are drawn, never emoji.
- PWA icons are generated from the brand colour and draw Joey's head
  (`node scripts/generate-icons.mjs`).

## Evidence on Hand

Real product truth exists in the repository: `README.md`, `HANDOFF.md`,
`DESIGN.md` and the live app at https://walklogger-c02fa.web.app. There are no
testimonials, customer logos, benchmarks, pricing or press — nothing of the kind
may be fabricated for future surfaces.

## Product Principles

1. **The walk is the product.** Every screen should make the walk easier to
   start, read, add to, or finish. Everything else is secondary by construction.
2. **Answer the question in one glance.** The gap since the last event sits at
   the top of the stage, flat and unmistakable.
3. **Logging must never be blocked.** No signal, one hand, phone locked — the
   entry still lands and syncs later. A mis-tap is one tap away from undone.
4. **One shared truth, many caregivers.** One running walk, the same live
   record on every phone, readable after people or places change.
5. **The comment is the story.** A result without the reason behind it is only
   half the report; keep the family's words attached to the walk.
6. **Hebrew first, not translated.** Copy, dates, numbers and layout are
   designed in Hebrew and RTL from the start.
7. **Cute, but legible outdoors.** Kawaii is the world, not an excuse for low
   contrast, small targets or decoration over the working screen.

## Accessibility & Inclusion

The app is used one-handed outdoors and in low-attention moments, so controls
are at least 44px, primary actions are 68–76px tall, and text is verified for
contrast in both light and dark worlds. Motion (tail, bob, hop, stamp) is
decorative and collapses under `prefers-reduced-motion`. The layout is RTL and
uses logical properties throughout; numbers inside Hebrew sentences are isolated
left-to-right. A dedicated WCAG audit is still future work; the current UI is
designed to meet AA but has not been independently certified.
