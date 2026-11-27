# היומן של ג'ואי — Handoff

Audience: another LLM/engineer continuing this work. Read this first, then `README.md`
and `DESIGN.md`.

**Product:** a Hebrew-first PWA for a family's shared log of a toy poodle (Joey).
The walk is the product: it starts when someone leaves, is shared live with every
caregiver, collects free-text comments during the walk, and closes with a duration
and a result (pee / poop / both / neither). A **find at home** is the peer action.
Statistics are secondary and live behind Settings.

**Stack (versions pinned):** Next.js 16.4.6 (App Router, `output: 'export'`,
Turbopack), React 19.3.1, TypeScript 7.0.2, Tailwind 4.3.3 (via
`@tailwindcss/turbopack`, no postcss), Firebase JS SDK 13.1.0 (Auth, Firestore),
Zod 4.6.7, Recharts 3.10.1, Vitest 5.0.5, ESLint 10. Rubik via `next/font/google`
(Hebrew + Latin). npm workspaces monorepo. No custom API: **Firestore Security
Rules are the trust boundary.**

Firebase project: `walklogger-c02fa` (web config is in gitignored
`apps/web/.env.local`; template in `.env.local.example`). Spark (free) plan.

## Layout
```
apps/web/src/app/          routes: / (walk stage + today), sign-in, onboarding, join,
                           log, log/edit, history, stats, settings, offline, manifest.ts
apps/web/src/components/   walk-stage, walk-book, entry-card, glance, comment-composer,
                           walk-comments, joey, live-notifications, app-shell, log-form,
                           form/ui primitives, stats-charts, settings/*, pwa
apps/web/src/lib/data/     Firestore access: household, logs (+ comments), places, refs
apps/web/src/lib/firebase/ client (lazy singletons, offline cache, emulator switch),
                           auth, converters, config
apps/web/src/lib/          walk-timer, walk-log, notifications (prefs + quiet hours),
                           preview/store (seeded in-memory household)
apps/web/src/providers/    auth, household (live subscriptions), toast (+ undo action)
apps/web/public/           sw.js (v4), icons/*.png (generated Joey head)
packages/shared/           Zod domain (walks, comments), stats, Hebrew formatting, siteConfig
tests/rules/               Firestore rules tests (emulator)
scripts/                   check-env.mjs, generate-icons.mjs, run-local.mjs
firestore.rules  firestore.indexes.json  storage.rules (deny-all)  firebase.json  .firebaserc
```

Data model: `users/{uid}{householdId}`, `households/{hid}` -> `members/{uid}`,
`places/{id}`, `logs/{id}`; `invites/{code}` (get-only, 192-bit code, <=7d TTL).
Logs denormalise `walkerName`/`placeLabel` and comment `authorName`.

## What changed in the makeover (this branch)

1. **Hebrew-first + RTL.** `<html lang="he" dir="rtl">`; all copy written in
   Hebrew; dates/numbers use `he-IL`; numbers are isolated LTR inside sentences.
   `siteConfig` is Hebrew (`היומן של ג'ואי`, tagline `כל טיול. כל עניין.`).
   Rubik replaces Bricolage/Hanken; one family, heavy display weights.
2. **New visual world.** Cream paper + poodle brown + pastel stickers; full dark
   mode via token overrides; Joey drawn once as an SVG with five poses
   (`idle`, `walking`, `happy`, `sheepish`, `find`) and used as the walk state.
   PWA icons now draw Joey's head (`scripts/generate-icons.mjs`).
3. **The walk stage replaces the dashboard cards.** Idle: flat glance, Joey,
   "יוצאים לטיול" (76px) and "מצאנו בבית" (68px), link to a past entry. Running:
   live timer, Joey walking, pee/poop toggles, always-visible comment composer
   with an inline "נשלח למשפחה" paw stamp, finish/discard. One running walk at a
   time, shared across devices via `status: 'active'`.
4. **Comments on walks.** `comments: WalkComment[]` on the log document
   (`id`, `text`, `createdAt`, `authorUid`, `authorName`). Added with
   `arrayUnion`, edited/deleted with a full-array update, capped at 50 by rules.
   The edit page has the thread plus a composer; the entry card expands to a
   read-only thread; deleting a comment offers undo.
5. **Undo for deletes.** The toast provider accepts one action; deleting an
   entry/comment shows "ביטול" for 7s. Restoring an entry re-creates it (fresh id,
   which the create rule requires) with its comments; restoring a comment
   `arrayUnion`s it back. Discarding a running walk is still confirmed.
6. **Live notifications (phase A).** `live-notifications.tsx` watches the
   household log and detects a walk starting, a find, a new comment and a walk
   finishing. It shows a Joey banner in-app and, when the tab is hidden and
   permission is granted, a browser notification. Per-person prefs and quiet
   hours live in localStorage (`lib/notifications.ts`) under the account uid;
   quiet hours apply to browser notifications, with an "allow finds at night"
   exception. Settings has the full section.
7. **Stats moved behind Settings.** Nav is בית / יומן / הגדרות; `/stats` is
   linked from Settings. History uses the same expandable entry card.
8. **Legacy data.** `note` is preserved and displayed as a comment-like line;
   `comments`/`status` are optional on read so pre-redesign documents still
   update. New writes always include `status` and `comments: []`.

## Verified at HEAD (this worktree)

`npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test`
(70 web + 28 shared), `npm run build` (13 static routes) all pass.

**Rules tests were not run here**: this machine has no Java on `PATH` and no
`~/.local/jre`, and the Firebase CLI is not logged in. The rules file was
updated (comments/status) and new emulator tests were added in
`tests/rules/logs.test.ts`; run them with
`PATH=$HOME/.local/jre/bin:$PATH npm run test:rules` where Java 21 is installed.

## Known issues and decisions

- **One running walk.** Starting writes the entry with `status: 'active'`; the
  stage shows the newest active walk from anyone. A local timer
  (`walklogger.walkStartedAt`, JSON `{startedAt, logId, householdId}`) covers the
  frame before the listener and survives reloads. A stale timer (walk discarded
  or finished elsewhere) is cleared after 10s when its log is missing or done.
- **Delete undo creates a new id.** That is deliberate: the create rule requires
  `createdAt == request.time`, so a deleted document cannot be re-created with its
  old timestamps. The visible content and comments are preserved.
- **Comment edits are read-modify-write** on the full array (family-sized data).
  Two people editing the same comment at the same moment is a last-write-wins
  case; not worth a transaction for a household of five.
- **The preview store is in-memory** (`lib/preview/store.ts`). Reloading
  `/preview` reseeds; the walk timer is localStorage, so a reload mid-walk shows
  the local timer until the active log is gone and the stale-timer cleanup fires.
- **`isEmailLinkUrl` returns false in preview** so `/sign-in` does not initialise
  Firebase without a config.
- **Notification banners are deferred with `setTimeout(..., 0)`** to satisfy the
  React lint rule against synchronous setState in an effect body.

## Still to build

- **Notifications phase B:** FCM + Cloud Functions (needs Blaze) for closed-app
  push; move prefs to the user document, register a token, add a service-worker
  `push` handler. The current pref shape is designed for this move. Recorded in
  `BACKLOG.md`.
- **English toggle** for sitters who do not read Hebrew (deferred; Hebrew is the
  product language).
- **App Check** (reCAPTCHA Enterprise) and API-key HTTP-referrer restriction.
  Needs console setup.
- **Playwright E2E** against the emulators (auth + walk start/finish + comment).
  The unit/component and rules layers are covered; end-to-end is the remaining
  test gap.
- The logs listener is capped at 1500 docs (`limit(1500)`), so History and Stats
  only see those. Revisit if needed.
- A dedicated WCAG audit; the UI is designed for AA but not certified.

## Deployed state

- Live at **https://walklogger-c02fa.web.app**. The live build is the previous
  "warm paper utility" design until this branch is deployed with `npm run deploy`.
- Google sign-in is enabled; **email-link sign-in must be confirmed** in the
  console (Authentication → Sign-in method → Email link).
- Firebase Storage is not set up and the app does not use it. `npm run deploy`
  intentionally excludes storage.
- Prod builds use `apps/web/.env.production.local`
  (`NEXT_PUBLIC_USE_EMULATORS=false`), which overrides `.env.local`. Both files
  are gitignored.
- Redeploy everything with `npm run deploy`.

## Needs the user (an agent cannot do these)

1. Firebase console: confirm **Authentication → Sign-in method → Email link
   (passwordless)** is enabled. Google is already enabled; `localhost` and the
   hosting domains are authorised.
2. Restrict the browser API key to the hosting domains (Google Cloud console →
   Credentials), and add App Check later.
3. Decide on phase B (Blaze + Cloud Functions) for true push notifications.
4. Run `npm run deploy` when the redesign is approved; the live app is still the
   old build.

## Gotchas

- `NEXT_PUBLIC_*` reads must stay literal `process.env.X` (Next inlines them
  textually); see `lib/firebase/client.ts`.
- Static export: no `rewrites/redirects/headers` in `next.config.ts` (use
  `firebase.json`); no dynamic route segments for records (edit uses
  `/log/edit?id=`); `images.unoptimized`.
- RTL: use logical properties (`ps`, `pe`, `ms`, `me`, `start`, `end`), not
  `pl/pr`. The bottom nav is RTL; the chart plot stays `dir="ltr"`.
- Hebrew has no uppercase: do not add `uppercase` or wide tracking to labels.
- React lint rules: no `Date.now()` in render (use `new Date().getTime()` in a
  state initializer) and no synchronous `setState` in an effect body.
- Writes are fire-and-forget (offline queue); failures surface through toasts.
- `npm run format:check` is enforced in CI; `.prettierrc.json` uses
  `printWidth: 90`. Run `npm run format` before committing.
- The service worker is only registered in production, so `next dev` never serves
  a stale cache. Bump `VERSION` in `public/sw.js` when the shell changes.
- `apps/web/AGENTS.md` (generated) warns Next 16 differs from older knowledge;
  docs live in `node_modules/next/dist/docs/`.
- `npm run build` needs network once for `next/font` (Rubik); it is then
  self-hosted in the build.
- The design preview (`npm run preview`) needs no Firebase and no auth; the
  in-memory store reseeds on reload.
