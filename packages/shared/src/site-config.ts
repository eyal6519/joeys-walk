/**
 * Single source of truth for product branding and PWA metadata.
 *
 * The app is Hebrew-first: every user-facing string is written in Hebrew, the
 * document is `dir="rtl"`, and `locale` drives dates, numbers and the manifest.
 *
 * Renaming the app is a change here plus `apps/web/src/app/manifest.ts`, and
 * nothing else: no schema, storage or infrastructure is affected.
 */
export const siteConfig = {
  name: "היומן של ג'ואי",
  shortName: "ג'ואי",
  tagline: 'כל טיול. כל עניין.',
  description: "היומן המשפחתי של ג'ואי: טיולים, פיפי וקקי, וכל מה שקרה בדרך.",
  dogName: "ג'ואי",
  dogBreed: 'פודל צעצוע',
  themeColor: '#a9713f',
  backgroundColor: '#fbf4e9',
  locale: 'he',
  startUrl: '/',
} as const;

export type SiteConfig = typeof siteConfig;
