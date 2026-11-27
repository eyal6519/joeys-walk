'use client';

import Link from 'next/link';

import { AccountSection } from '@/components/settings/account-section';
import { DogSection } from '@/components/settings/dog-section';
import { InviteSection } from '@/components/settings/invite-section';
import { MembersSection } from '@/components/settings/members-section';
import { NotificationsSection } from '@/components/settings/notifications-section';
import { PlacesSection } from '@/components/settings/places-section';
import { ChartIcon, ChevronLeftIcon } from '@/components/icons';
import { Card, PageHeader } from '@/components/ui';

function StatsLink() {
  return (
    <Card className="flex flex-col gap-2">
      <Link
        href="/stats"
        className="flex min-h-11 items-center gap-3 rounded-[0.6rem] text-start"
      >
        <span
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-full bg-[color-mix(in_oklab,var(--color-mint)_65%,var(--color-surface-raised))] text-ink-soft"
        >
          <ChartIcon size={20} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-[15px] font-bold">נתונים והיסטוריה</span>
          <span className="text-[12.5px] text-ink-muted">
            סיכום לווטרינר: כמה, כמה זמן, ומי מטייל
          </span>
        </span>
        <ChevronLeftIcon size={17} className="shrink-0 text-ink-muted" />
      </Link>
    </Card>
  );
}

function Settings() {
  return (
    <>
      <PageHeader title="הגדרות" subtitle="הכלב, הבית, האנשים והחשבון שלכם" />
      <DogSection />
      <NotificationsSection />
      <PlacesSection />
      <MembersSection />
      <InviteSection />
      <StatsLink />
      <AccountSection />
    </>
  );
}

export default function SettingsPage() {
  return <Settings />;
}
