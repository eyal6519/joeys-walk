'use client';

import { useState } from 'react';

import {
  NOTIFY_KIND_LABEL,
  readNotifyPrefs,
  writeNotifyPrefs,
  type NotifyKind,
  type NotifyPrefs,
} from '@/lib/notifications';
import { useHousehold } from '@/providers/household-provider';

import { BellIcon, CheckIcon } from '../icons';
import { Button, Card, SectionHeading, cx } from '../ui';

function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  hint?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 border-t border-line py-3 text-start first:border-t-0"
    >
      <span className="flex min-w-0 flex-col">
        <span className="text-[14.5px] font-semibold">{label}</span>
        {hint ? <span className="text-[12px] text-ink-muted">{hint}</span> : null}
      </span>
      <span
        aria-hidden="true"
        className={cx(
          'relative h-7 w-12 shrink-0 rounded-full transition-colors duration-150',
          checked ? 'bg-live' : 'bg-surface-sunken',
        )}
      >
        <span
          className={cx(
            'absolute top-1 size-5 rounded-full bg-surface-raised shadow transition-[inset-inline-start] duration-150',
            checked ? 'start-1' : 'start-6',
          )}
        />
      </span>
    </button>
  );
}

function permissionLabel(permission: NotificationPermission | 'unsupported'): string {
  if (permission === 'granted') return 'התראות הדפדפן פעילות';
  if (permission === 'denied') return 'התראות הדפדפן חסומות';
  if (permission === 'unsupported') return 'הדפדפן הזה לא תומך בהתראות';
  return 'התראות הדפדפן כבויות';
}

/**
 * Per-person notification settings. The four events mirror what the family
 * would want to hear from the group; quiet hours are per person, because not
 * everyone goes to bed at the same time.
 */
export function NotificationsSection() {
  const { actor } = useHousehold();
  const [prefs, setPrefs] = useState<NotifyPrefs>(() => readNotifyPrefs(actor.uid));
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(
    () => (typeof Notification === 'undefined' ? 'unsupported' : Notification.permission),
  );

  function update(patch: Partial<NotifyPrefs>) {
    setPrefs((current) => {
      const next = { ...current, ...patch };
      writeNotifyPrefs(actor.uid, next);
      return next;
    });
  }

  async function ask() {
    if (typeof Notification === 'undefined') return;
    const result = await Notification.requestPermission();
    setPermission(result);
    if (result === 'granted') {
      try {
        new Notification("היומן של ג'ואי", {
          body: 'מעכשיו נספר לכם כשמשהו קורה אצל ג׳ואי.',
          icon: '/icons/icon-192.png',
        });
      } catch {
        // The permission is what matters; the test ping is a nicety.
      }
    }
  }

  const kinds: NotifyKind[] = ['walkStarted', 'find', 'comment', 'finished'];

  return (
    <section aria-labelledby="notify-heading" className="flex flex-col gap-3">
      <SectionHeading id="notify-heading">התראות</SectionHeading>
      <Card className="flex flex-col gap-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-[color-mix(in_oklab,var(--color-butter)_65%,var(--color-surface-raised))] text-brand-strong"
          >
            <BellIcon size={20} />
          </span>
          <div className="flex min-w-0 flex-col gap-1">
            <p className="text-[14px] font-semibold">{permissionLabel(permission)}</p>
            <p className="text-[12.5px] leading-snug text-ink-muted">
              כשהאפליקציה פתוחה תופיע התראה קטנה. כשהמסך כבוי או האפליקציה סגורה, ההתראה
              תגיע בהמשך.
            </p>
          </div>
        </div>

        {permission === 'default' ? (
          <Button variant="secondary" className="self-start" onClick={() => void ask()}>
            <BellIcon size={17} />
            הפעלת התראות בדפדפן
          </Button>
        ) : null}

        <div className="flex flex-col">
          {kinds.map((kind) => (
            <Toggle
              key={kind}
              checked={prefs[kind]}
              onChange={(value) => update({ [kind]: value })}
              label={NOTIFY_KIND_LABEL[kind]}
              hint={
                kind === 'comment'
                  ? 'כשמישהו מוסיף עדכון לטיול'
                  : kind === 'find'
                    ? 'כשמישהו מוצא פיפי או קקי בבית'
                    : kind === 'walkStarted'
                      ? 'כשמישהו יוצא לטיול'
                      : 'כשהטיול נסגר עם משך'
              }
            />
          ))}
        </div>

        <div className="border-t border-line pt-3">
          <Toggle
            checked={prefs.quietEnabled}
            onChange={(value) => update({ quietEnabled: value })}
            label="שעות שקט"
            hint="לא להרעיש בלילה"
          />
          {prefs.quietEnabled ? (
            <div className="flex flex-col gap-3 pt-2">
              <div className="flex items-center gap-2">
                <label className="flex flex-1 flex-col gap-1">
                  <span className="text-[12px] font-bold text-ink-muted">מ־</span>
                  <input
                    type="time"
                    value={prefs.quietStart}
                    onChange={(e) => update({ quietStart: e.target.value })}
                    className="min-h-11 w-full rounded-control border border-line-strong bg-surface-raised px-3 text-[15px] font-semibold"
                  />
                </label>
                <label className="flex flex-1 flex-col gap-1">
                  <span className="text-[12px] font-bold text-ink-muted">עד</span>
                  <input
                    type="time"
                    value={prefs.quietEnd}
                    onChange={(e) => update({ quietEnd: e.target.value })}
                    className="min-h-11 w-full rounded-control border border-line-strong bg-surface-raised px-3 text-[15px] font-semibold"
                  />
                </label>
              </div>
              <Toggle
                checked={prefs.quietAllowFinds}
                onChange={(value) => update({ quietAllowFinds: value })}
                label="מציאה בבית בכל זאת"
                hint="אם קרה משהו בבית, גם בשעות השקט"
              />
            </div>
          ) : null}
        </div>

        {prefs.quietEnabled ? (
          <p className="flex items-center gap-1.5 text-[12px] font-medium text-ink-muted">
            <CheckIcon size={14} className="text-live" />
            השקט חל על התראות הדפדפן. בתוך האפליקציה תמיד רואים מה קרה.
          </p>
        ) : null}
      </Card>
    </section>
  );
}
