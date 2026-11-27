'use client';

import Link from 'next/link';

import { CloudOffIcon } from '@/components/icons';
import { Joey } from '@/components/joey';
import { buttonClass } from '@/components/ui';

export default function OfflinePage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
      <Joey pose="sheepish" size={140} />
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="grid size-10 place-items-center rounded-[0.9rem] bg-surface-sunken text-ink-muted"
        >
          <CloudOffIcon size={22} />
        </span>
        <h1 className="text-2xl font-extrabold tracking-tight">אתם לא מחוברים</h1>
      </div>
      <p className="text-ink-muted">
        בפעם הראשונה צריך חיבור כדי לפתוח את היומן. כל מה שנרשם בלי חיבור נשמר במכשיר
        ויסונכרן לבד כשיחזור האינטרנט.
      </p>
      <Link href="/" className={buttonClass('primary')}>
        לנסות שוב
      </Link>
    </main>
  );
}
