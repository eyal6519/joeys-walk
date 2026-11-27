'use client';

import { updateHousehold } from '@/lib/data/household';
import { useHousehold } from '@/providers/household-provider';

import { HouseholdForm } from '../household-form';
import { Card, SectionHeading } from '../ui';

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-line py-2.5 first:border-t-0 first:pt-0">
      <dt className="text-sm font-medium text-ink-muted">{label}</dt>
      <dd className="text-start font-semibold">{value}</dd>
    </div>
  );
}

export function DogSection() {
  const { household, isOwner } = useHousehold();

  return (
    <section aria-labelledby="dog-heading" className="flex flex-col gap-3">
      <SectionHeading id="dog-heading">הכלב והבית</SectionHeading>
      <Card>
        {isOwner ? (
          <HouseholdForm
            initial={{
              name: household.name,
              dogName: household.dogName,
              dogBreed: household.dogBreed,
              dogBirthDate: household.dogBirthDate,
            }}
            submitLabel="שמירת שינויים"
            onSubmit={(input) => updateHousehold(household.id, input)}
          />
        ) : (
          <dl className="flex flex-col">
            <Row label="כלב" value={household.dogName} />
            <Row label="גזע" value={household.dogBreed ?? '—'} />
            <Row label="בית" value={household.name} />
            <Row
              label="יום הולדת"
              value={
                household.dogBirthDate
                  ? household.dogBirthDate.toLocaleDateString('he-IL')
                  : '—'
              }
            />
            <p className="pt-3 text-sm text-ink-muted">רק בעל הבית יכול לשנות את אלה.</p>
          </dl>
        )}
      </Card>
    </section>
  );
}
