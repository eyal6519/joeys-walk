'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { signOut } from '@/lib/firebase/auth';
import { leaveHousehold } from '@/lib/data/household';
import { useHousehold } from '@/providers/household-provider';
import { useToast } from '@/providers/toast-provider';

import { Button, Card, SectionHeading } from '../ui';

export function AccountSection() {
  const router = useRouter();
  const { household, actor, isOwner } = useHousehold();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  async function leave() {
    if (!window.confirm(`לצאת מ${household.name}? אפשר לחזור עם הזמנה חדשה.`)) return;
    setBusy(true);
    try {
      await leaveHousehold(actor, household.id);
      router.replace('/');
    } catch (e) {
      toast(`לא הצלחנו לצאת: ${e instanceof Error ? e.message : 'נסו שוב'}`, 'error');
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="account-heading" className="flex flex-col gap-3">
      <SectionHeading id="account-heading">חשבון</SectionHeading>
      <Card className="flex flex-col gap-3">
        <Button
          variant="secondary"
          className="self-start"
          onClick={() => {
            void signOut();
          }}
        >
          התנתקות
        </Button>

        {isOwner ? (
          <p className="text-sm text-ink-muted">
            אתם הבעלים של {household.name}, ולכן אי אפשר לצאת ממנו. העברת בעלות עוד לא
            נתמכת.
          </p>
        ) : (
          <Button
            variant="ghost"
            disabled={busy}
            className="self-start text-danger"
            onClick={() => void leave()}
          >
            {busy ? 'יוצאים…' : `יציאה מ${household.name}`}
          </Button>
        )}
      </Card>
    </section>
  );
}
