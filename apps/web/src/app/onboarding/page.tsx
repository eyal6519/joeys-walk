'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { SignedInOnly } from '@/components/app-shell';
import { HouseholdForm } from '@/components/household-form';
import { Card, PageHeader, Spinner } from '@/components/ui';
import { createHousehold } from '@/lib/data/household';
import { HouseholdProvider, useHouseholdState } from '@/providers/household-provider';
import { useSignedIn } from '@/providers/auth-provider';

function Onboarding() {
  const router = useRouter();
  const auth = useSignedIn();
  const state = useHouseholdState();

  // Someone who already has a household has nothing to do here.
  useEffect(() => {
    if (state.status === 'ready') router.replace('/');
  }, [state.status, router]);

  if (state.status === 'loading' || state.status === 'ready') return <Spinner />;

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-5 py-10">
      <PageHeader title="נכיר את הכלב" subtitle="לוקח דקה. אפשר לשנות הכל אחר כך." />
      <Card>
        <HouseholdForm
          initial={{
            dogName: "ג'ואי",
            dogBreed: 'פודל צעצוע',
            name: `הבית של ${auth.name}`,
          }}
          submitLabel="יצירת הבית"
          onSubmit={async (input) => {
            await createHousehold({ uid: auth.user.uid, name: auth.name }, input);
            router.replace('/');
          }}
        />
      </Card>
      <p className="text-center text-sm text-ink-muted">
        מישהו כבר הקים את הבית?{' '}
        <Link href="/join" className="font-medium text-brand-strong underline">
          הצטרפו עם הזמנה
        </Link>
      </p>
    </main>
  );
}

export default function OnboardingPage() {
  return (
    <SignedInOnly>
      <HouseholdProvider>
        <Onboarding />
      </HouseholdProvider>
    </SignedInOnly>
  );
}
