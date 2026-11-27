# היומן של ג'ואי 🐩

The family log for a toy poodle, built on Firebase. Hebrew-first, right-to-left,
and shaped around **the walk**: it starts when someone leaves, it is shared live
with every caregiver, and it keeps the comments that used to go to the family
WhatsApp group.

Every entry is one of two things:

- **A walk** — who took Joey, when, how long, what he did (pee, poop, both, or
  nothing), and the free-text comments that explain the walk: "he met a dog
  friend", "he saw a big dog and refused to go", "he ate something weird".
- **A find at home** — what he did, and where, picked from your own list of
  places or typed freehand.

The glance at the top of the home screen answers the one question that matters
in the moment: **when did he last go?** Statistics are secondary, behind
Settings, and are good enough to show at a vet visit.

The visual world is a kawaii poodle notebook: warm cream paper, poodle brown,
soft pastels, and Joey himself as the state indicator — idle, walking, happy,
sheepish, or curious.

---

## Just want to use it? (no setup, no account)

Everything runs on your own computer in "test mode" — nothing is sent anywhere and
no Firebase account is needed.

1. Open a terminal in this folder.
2. First time only, run: `npm install`
3. Then run: `npm start`
4. When it says the app is ready, open **http://localhost:3000**
5. On the sign-in screen, click **"חשבון בדיקה מקומי"**.

That's it. To stop, go back to the terminal and press **Ctrl+C**.

Notes:

- Test data lives only on this computer and is cleared every time you stop with
  Ctrl+C, so it is safe to experiment.
- To use it for real — on your phone, synced, and shared with family — see
  **Publishing (for real use)** below, then use **Settings → הזמנת מישהו** to add
  the other caregivers.

### Publishing (for real use)

The app is already published at **https://walklogger-c02fa.web.app**. After any
code change, publish it with one command (requires `npx firebase login` once):

```bash
npm run deploy
```

This builds the app in production mode (talking to the real Firebase project, not
the local test backend) and uploads the app, security rules, and indexes.

Before sharing the link, make sure in the Firebase console that **Authentication →
Sign-in method** has both **Google** and **Email link (passwordless)** turned on.

---

## How it works

- **The walk is the product.** Starting a walk writes an `active` walk
  immediately, so every caregiver sees the same walk running. Pee and poop are
  toggles (a mis-tap is one tap away from undone), comments are typed in an
  always-visible field, and finishing adds the duration and closes the walk.
- **Comments belong to the walk.** They are timestamped, authored, editable and
  deletable; they never float outside a walk. A walk that logged nothing plus the
  comment that explains it ("he saw a big dog and refused") is a complete report.
- **One running walk at a time.** If someone else's walk is running, it is the
  stage on your phone too; you can add to it or finish it.
- **Found at home is a peer action**, one tap from the stage, and stays in the
  day's list.
- **Notifications are live.** While the app is open (or in a background tab), a
  walk starting, a find, a new comment or a walk finishing shows a small Joey
  banner; browser notifications fire if allowed. Quiet hours and per-event
  toggles are per person. True closed-app push is phase B (see `BACKLOG.md`).
- **Offline is normal.** Writes are fire-and-forget, queued in Firestore's
  persistent cache, and surface failures through toasts. Deletes offer undo.
- **Hebrew first.** `lang="he"` and `dir="rtl"` at the root, all copy written in
  Hebrew, numbers isolated LTR inside sentences, Rubik for both Hebrew and Latin.

---

## Stack

| Layer | Choice |
| --- | --- |
| Frontend | Next.js 16 (App Router, TypeScript, static export) |
| Styling | Tailwind CSS v4 |
| Type | Rubik via `next/font` (Hebrew + Latin) |
| Backend | Firebase Auth, Cloud Firestore, Security Rules |
| Hosting | Firebase Hosting (static) |
| PWA | Manifest + hand-written service worker (offline shell, install prompt) |
| Tests | Vitest + Testing Library, Firebase Emulator Suite for rules |
| Tooling | ESLint 10 (flat config), Prettier, GitHub Actions |

There is intentionally **no custom API layer**. Reads and writes go straight from the
browser to Firestore and are authorised by Security Rules, which are the single trust
boundary. This removes a whole class of bugs (and a whole deployment target) at the cost
of doing more work in rules, which are tested against the emulator.

---

## Prerequisites

- **Node.js 22 or newer** (24 is what this was built on)
- **Java 17+** — only needed for the Firebase Emulator Suite
  (`sudo apt install -y default-jre-headless`). Nothing else requires it.

---

## Getting started

```bash
npm install
cp apps/web/.env.local.example apps/web/.env.local   # then fill in your Firebase config
npm run check:env                                    # fails fast if anything is missing
npm run dev
```

The app runs at http://localhost:3000 and, with
`NEXT_PUBLIC_USE_EMULATORS=true`, talks only to the local Emulator Suite.

Start the emulators in a second terminal:

```bash
npm run emulators   # Firestore :8080, Auth :9099, UI :4000
```

### Design preview (no auth, no Firebase)

```bash
npm run preview   # http://localhost:3000
```

Serves a seeded, in-memory household (Hebrew names, walks, comments) so the
interface can be reviewed without signing in. Development builds only.

### Where to get the config values

Firebase console → **Project settings → General → Your apps → Web app → Config**.

These values are **not secrets**. Firebase web config is shipped to every visitor by
design; it is not a credential. What protects your data is Security Rules, plus App Check
(phase 6) and an API key restricted to your own domains. Never put a service account key
in `.env.local`.

---

## Scripts

Run from the repository root.

| Command | What it does |
| --- | --- |
| `npm start` | Run everything locally in test mode: emulators + app, one command |
| `npm run dev` | Next dev server (`apps/web`) |
| `npm run preview` | Design preview with a seeded in-memory household |
| `npm run build` | Static export to `apps/web/out` |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` across all workspaces |
| `npm test` | Vitest (web + shared) |
| `npm run test:rules` | Firestore rules tests (needs Java + the emulator) |
| `npm run check:env` | Validates `.env.local` before building |
| `npm run format` | Prettier write |
| `npm run emulators` | Firebase Emulator Suite |
| `npm run deploy:hosting` | Build then deploy to Firebase Hosting |

---

## Layout

```
apps/web/           Next.js PWA
  src/app/          routes (home, log, history, stats, settings, ...), layout, manifest, styles
  src/components/   walk-stage, walk-book, entry-card, glance, comment-composer,
                    walk-comments, joey, live-notifications, forms, settings/*
  src/lib/data/     Firestore access (household, logs + comments, places, refs)
  src/lib/firebase/ SDK initialisation and config mapping
  src/lib/          walk timer, walk log helpers, notification prefs, preview store
  src/providers/    auth, household and toast context
  public/           service worker and generated PWA icons
packages/shared/    Zod domain (walks, comments), stats, formatting, siteConfig
scripts/            repo tooling (env check, icon generation)
firestore.rules     Security Rules — the trust boundary
firebase.json       Hosting, emulator and deployment configuration
```

---

## Notable decisions

- **Hebrew-only, RTL-native.** Copy is written in Hebrew, not translated. There is
  no English toggle; a sitter who does not read Hebrew can still report with the
  icons. If a toggle is ever needed, it is a real feature, not a string table.
- **The walk has a status.** A walk is `active` while it is happening and `done`
  when finished; this is what makes one shared running walk possible across
  devices. The field is optional on read so older entries still update.
- **Comments are an array on the walk document.** The listener is capped at 1500
  logs, so a subcollection per walk would multiply listeners; an array keeps the
  whole record in one snapshot. Rules bound the list size and the log schema.
- **Undo instead of confirmation for deletes.** Deleting an entry or a comment
  shows a toast with "ביטול" for seven seconds; restoring re-creates the entry
  (with a fresh id, which the create rule requires). Discarding a running walk is
  the exception: it is confirmed because it drops the timer and its entries.
- **Notifications are phase A.** Live in-app banners and browser notifications
  while the app is open; the preference shape is the one a user document and an
  FCM token will need for phase B. Closed-app push needs Blaze + Cloud Functions.
- **Static export, not SSR.** Keeps the app on Firebase's free Spark plan and removes any
  server to operate. The cost is that `rewrites`, `redirects` and `headers` cannot be
  declared in `next.config.ts` — they live in `firebase.json` instead.
- **Offline writes are mandatory.** Firestore's persistent local cache is enabled at
  startup so logging a walk in a park with no signal works normally and syncs later.
- **Denormalised `walkerName`, `placeLabel`, and comment author names** are stored on
  each record so history stays readable after someone leaves or a place is renamed.
- **No dynamic route segments for records.** A static export cannot prerender unknown
  IDs, so record detail pages are addressed by query string instead.

---

## Roadmap

- [x] **Phase 0** — monorepo, Next.js static export, Firebase wiring, CI
- [x] **Phase 1** — Auth, onboarding, Joey's profile, default places
- [x] **Phase 2** — Firestore rules + emulator test suite, shared domain model
- [x] **Phase 3** — walk and home-find logging, dashboard
- [x] **Phase 4** — history, filters, stats
- [x] **Phase 5** — places management, household invites
- [x] **Phase 6** — PWA install, offline shell, icons, install prompt
- [x] **Phase 7** — Hebrew-first kawaii redesign: walk stage, comments, live notifications
- [ ] **Phase 7b** — true closed-app push (FCM + Cloud Functions, Blaze)
- [ ] **Phase 8** — App Check (reCAPTCHA Enterprise), key restrictions, WCAG audit
- [ ] **Phase 9** — deploy pipeline, docs

## PWA icons

`apps/web/public/icons/*.png` are generated, not hand-drawn:

```bash
node scripts/generate-icons.mjs
```

It rasterises Joey's head (topknot, ears, eyes and nose cut out) in cream on the
brand brown, and encodes the PNGs with Node's zlib, so no image toolchain is
required. Re-run it if the brand colour or the mark changes.
