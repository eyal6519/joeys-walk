import { z } from 'zod';

/** What Joey did. `neither` is only meaningful for walks ("went out, nothing happened"). */
export const POTTY_VALUES = ['pee', 'poop', 'both', 'neither'] as const;
export type Potty = (typeof POTTY_VALUES)[number];

export const LOG_TYPES = ['home', 'walk'] as const;
export type LogType = (typeof LOG_TYPES)[number];

export function pottyToFlags(potty: Potty): { pee: boolean; poop: boolean } {
  return {
    pee: potty === 'pee' || potty === 'both',
    poop: potty === 'poop' || potty === 'both',
  };
}

export function flagsToPotty(pee: boolean, poop: boolean): Potty {
  if (pee && poop) return 'both';
  if (pee) return 'pee';
  if (poop) return 'poop';
  return 'neither';
}

/** Clock skew allowance: a log may be at most this far in the future. */
export const MAX_FUTURE_MS = 10 * 60 * 1000;

const occurredAt = z
  .date()
  .refine((d) => !Number.isNaN(d.getTime()), { message: 'בחרו תאריך ושעה תקינים' })
  .refine((d) => d.getTime() <= Date.now() + MAX_FUTURE_MS, {
    message: 'הזמן הזה עוד לא קרה',
  });

/** Legacy single note. New free text is a comment on a walk. */
const note = z
  .string()
  .trim()
  .max(500, 'עד 500 תווים')
  .nullable()
  .transform((value) => (value === '' ? null : value));

export const homeLogInputSchema = z
  .object({
    type: z.literal('home'),
    occurredAt,
    pee: z.boolean(),
    poop: z.boolean(),
    placeId: z.string().min(1).nullable(),
    placeLabel: z.string().trim().min(1, 'איפה מצאתם?').max(60, 'עד 60 תווים'),
    note,
  })
  .refine((value) => value.pee || value.poop, {
    message: 'בחרו מה היה',
    path: ['pee'],
  });

export const walkLogInputSchema = z.object({
  type: z.literal('walk'),
  occurredAt,
  pee: z.boolean(),
  poop: z.boolean(),
  walkerUid: z.string().min(1).nullable(),
  walkerName: z.string().trim().min(1, "מי לקח את ג'ואי?").max(60, 'עד 60 תווים'),
  durationMin: z
    .number('בדקות, בבקשה')
    .int('בדקות שלמות')
    .min(0, 'אי אפשר שלילי')
    .max(1440, 'טיול לא נמשך יותר מ־24 שעות')
    .nullable(),
  note,
});

export const logInputSchema = z.discriminatedUnion('type', [
  homeLogInputSchema,
  walkLogInputSchema,
]);

export type HomeLogInput = z.infer<typeof homeLogInputSchema>;
export type WalkLogInput = z.infer<typeof walkLogInputSchema>;
export type LogInput = z.infer<typeof logInputSchema>;

/**
 * A free-text comment on a walk: the thing that used to go to the family group.
 * Comments belong to a walk, carry their author, and keep their own time.
 */
export type WalkComment = {
  id: string;
  text: string;
  createdAt: Date;
  authorUid: string;
  authorName: string;
};

export const commentInputSchema = z.object({
  text: z.string().trim().min(1, 'כתבו משהו קודם').max(500, 'עד 500 תווים'),
});
export type CommentInput = z.infer<typeof commentInputSchema>;

/**
 * A walk starts life as `active` the moment someone leaves, so every caregiver
 * sees the same walk running. Finishing it (duration + result) makes it `done`.
 * Home finds are always `done`.
 */
export type WalkStatus = 'active' | 'done';

/** A log as read back from storage. Fields not relevant to the type are `null`. */
export type LogRecord = {
  id: string;
  type: LogType;
  status: WalkStatus;
  occurredAt: Date;
  pee: boolean;
  poop: boolean;
  note: string | null;
  placeId: string | null;
  placeLabel: string | null;
  walkerUid: string | null;
  walkerName: string | null;
  durationMin: number | null;
  comments: WalkComment[];
  createdBy: string;
  createdByName: string;
};

export const placeInputSchema = z.object({
  label: z.string().trim().min(1, 'תנו למקום שם').max(40, 'עד 40 תווים'),
  icon: z.string().trim().max(8).nullable(),
});
export type PlaceInput = z.infer<typeof placeInputSchema>;

export type Place = {
  id: string;
  label: string;
  icon: string | null;
  order: number;
  archived: boolean;
};

export const DEFAULT_PLACES: readonly { label: string; icon: string | null }[] = [
  { label: 'סלון', icon: null },
  { label: 'מטבח', icon: null },
  { label: 'חדר שינה', icon: null },
  { label: 'אמבטיה', icon: null },
  { label: 'מסדרון', icon: null },
  { label: 'מרפסת', icon: null },
];

export const householdInputSchema = z.object({
  name: z.string().trim().min(1, 'איך קוראים לבית?').max(60),
  dogName: z.string().trim().min(1, 'איך קוראים לכלב?').max(40),
  dogBreed: z.string().trim().max(60).nullable(),
  dogBirthDate: z.date().nullable(),
});
export type HouseholdInput = z.infer<typeof householdInputSchema>;

export type Household = {
  id: string;
  name: string;
  ownerUid: string;
  dogName: string;
  dogBreed: string | null;
  dogBirthDate: Date | null;
};

export type Member = {
  uid: string;
  displayName: string;
  role: 'owner' | 'member';
};

export const INVITE_TTL_DAYS = 7;
