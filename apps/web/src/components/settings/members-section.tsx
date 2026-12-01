'use client';

import { useState, type FormEvent } from 'react';

import { removeMember, renameSelf } from '@/lib/data/household';
import { useHousehold } from '@/providers/household-provider';
import { useToast } from '@/providers/toast-provider';

import { PersonIcon } from '../icons';
import { Button, Card, ErrorNote, inputClass, SectionHeading } from '../ui';

const ROLE_LABEL = { owner: 'בעלים', member: 'משפחה' } as const;

export function MembersSection() {
  const { household, members, actor, isOwner } = useHousehold();
  const toast = useToast();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(actor.name);
  const [error, setError] = useState<string | null>(null);

  function save(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || trimmed.length > 80) {
      setError('שם בין 1 ל־80 תווים.');
      return;
    }
    setError(null);
    renameSelf(household.id, actor.uid, trimmed).catch((e: Error) =>
      toast(`לא הצלחנו לשנות את השם: ${e.message}`, 'error'),
    );
    setEditing(false);
  }

  function remove(uid: string, displayName: string) {
    if (!window.confirm(`להסיר את ${displayName} מ${household.name}?`)) return;
    removeMember(household.id, uid).catch((e: Error) =>
      toast(`לא הצלחנו להסיר: ${e.message}`, 'error'),
    );
  }

  return (
    <section aria-labelledby="members-heading" className="flex flex-col gap-3">
      <SectionHeading id="members-heading">אנשים</SectionHeading>
      <Card className="flex flex-col gap-3">
        <ul className="flex flex-col">
          {members.map((member) => (
            <li
              key={member.uid}
              className="flex items-center gap-2.5 border-t border-line py-2.5 first:border-t-0"
            >
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center rounded-full bg-surface-sunken text-ink-muted"
              >
                <PersonIcon size={18} />
              </span>
              <span className="flex-1 truncate font-semibold">
                {member.displayName}
                {member.uid === actor.uid && (
                  <span className="font-medium text-ink-muted"> (אני)</span>
                )}
              </span>
              <span className="rounded-full bg-surface-sunken px-2 py-0.5 text-[11px] font-bold text-ink-muted">
                {ROLE_LABEL[member.role]}
              </span>
              {isOwner && member.uid !== actor.uid && (
                <Button
                  variant="ghost"
                  size="link"
                  className="text-danger"
                  onClick={() => remove(member.uid, member.displayName)}
                >
                  הסרה
                </Button>
              )}
            </li>
          ))}
        </ul>

        {editing ? (
          <form onSubmit={save} className="flex flex-col gap-2">
            <input
              aria-label="השם שלכם"
              className={inputClass}
              maxLength={80}
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            {error ? <ErrorNote>{error}</ErrorNote> : null}
            <div className="flex gap-2">
              <Button type="submit" className="flex-1">
                שמירת השם
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setEditing(false);
                  setName(actor.name);
                  setError(null);
                }}
              >
                ביטול
              </Button>
            </div>
          </form>
        ) : (
          <Button
            variant="secondary"
            className="self-start"
            onClick={() => setEditing(true)}
          >
            שינוי השם שלי
          </Button>
        )}
      </Card>
    </section>
  );
}
