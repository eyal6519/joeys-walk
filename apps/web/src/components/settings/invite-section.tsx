'use client';

import { useState } from 'react';

import { createInvite } from '@/lib/data/household';
import { useHousehold } from '@/providers/household-provider';
import { useToast } from '@/providers/toast-provider';

import { ShareIcon } from '../icons';
import { Button, Card, ErrorNote, inputClass, SectionHeading } from '../ui';

export function InviteSection() {
  const { household, actor } = useHousehold();
  const toast = useToast();

  const [link, setLink] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<Date | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generate() {
    setBusy(true);
    setError(null);
    setCopied(false);
    try {
      const invite = await createInvite(actor, household);
      setLink(`${window.location.origin}/join?code=${encodeURIComponent(invite.code)}`);
      setExpiresAt(invite.expiresAt);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'לא הצלחנו ליצור הזמנה. נסו שוב.');
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      toast('לא הצלחנו להעתיק. אפשר לבחור את הקישור ולהעתיק ידנית.', 'error');
    }
  }

  async function share() {
    if (!link) return;
    if (navigator.share) {
      await navigator
        .share({ title: `להצטרף ליומן של ${household.dogName}`, url: link })
        .catch(() => {});
      return;
    }
    await copy();
  }

  return (
    <section aria-labelledby="invite-heading" className="flex flex-col gap-3">
      <SectionHeading id="invite-heading">הזמנת מישהו</SectionHeading>
      <Card className="flex flex-col gap-3">
        <p className="text-sm text-ink-muted">
          שתפו קישור כדי שעוד מישהו יעזור לטפל ב{household.dogName}. הקישורים פגים אחרי 7
          ימים.
        </p>
        {error ? <ErrorNote>{error}</ErrorNote> : null}
        {link ? (
          <div className="flex flex-col gap-2">
            <input
              aria-label="קישור הזמנה"
              className={inputClass}
              readOnly
              value={link}
              onFocus={(e) => e.currentTarget.select()}
            />
            {expiresAt ? (
              <p className="text-xs text-ink-muted">
                פג תוקף ב־{expiresAt.toLocaleString('he-IL')}.
              </p>
            ) : null}
            <div className="flex flex-wrap gap-2">
              <Button size="sm" className="whitespace-nowrap" onClick={() => void copy()}>
                {copied ? 'הועתק' : 'העתקת קישור'}
              </Button>
              <Button
                size="sm"
                variant="secondary"
                className="whitespace-nowrap"
                onClick={() => void share()}
              >
                שיתוף
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="whitespace-nowrap"
                disabled={busy}
                onClick={() => void generate()}
              >
                קישור חדש
              </Button>
            </div>
          </div>
        ) : (
          <Button disabled={busy} className="self-start" onClick={() => void generate()}>
            <ShareIcon size={18} />
            {busy ? 'יוצרים…' : 'יצירת קישור הזמנה'}
          </Button>
        )}
      </Card>
    </section>
  );
}
