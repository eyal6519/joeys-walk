'use client';

import { useState, type FormEvent } from 'react';

import { placeInputSchema, type Place } from '@walklogger/shared';

import { addPlace, deletePlace, reorderPlaces, updatePlace } from '@/lib/data/places';
import { useHousehold } from '@/providers/household-provider';
import { useToast } from '@/providers/toast-provider';

import { ChevronDownIcon, ChevronUpIcon, PinIcon } from '../icons';
import { Button, Card, EmptyState, ErrorNote, inputClass, SectionHeading } from '../ui';

type Draft = { label: string };

const EMPTY: Draft = { label: '' };

function PlaceRow({
  place,
  first,
  last,
  onMove,
  onEdit,
}: {
  place: Place;
  first: boolean;
  last: boolean;
  onMove: (dir: -1 | 1) => void;
  onEdit: () => void;
}) {
  return (
    <li className="flex items-center gap-2 border-t border-line py-2.5 first:border-t-0">
      <span
        aria-hidden="true"
        className="grid size-9 shrink-0 place-items-center rounded-[0.6rem] bg-surface-sunken text-ink-muted"
      >
        <PinIcon size={18} />
      </span>
      <span className="flex-1 break-words font-semibold leading-tight">
        {place.label}
      </span>
      <div className="flex shrink-0 items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          aria-label={`העברת ${place.label} למעלה`}
          disabled={first}
          onClick={() => onMove(-1)}
        >
          <ChevronUpIcon size={18} />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`העברת ${place.label} למטה`}
          disabled={last}
          onClick={() => onMove(1)}
        >
          <ChevronDownIcon size={18} />
        </Button>
        <Button variant="ghost" size="sm" onClick={onEdit}>
          עריכה
        </Button>
      </div>
    </li>
  );
}

export function PlacesSection() {
  const { household, places } = useHousehold();
  const toast = useToast();

  const active = places.filter((p) => !p.archived);
  const archived = places.filter((p) => p.archived);

  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<Draft>(EMPTY);
  const [error, setError] = useState<string | null>(null);

  const nextOrder = places.reduce((max, p) => Math.max(max, p.order), -1) + 1;

  function move(place: Place, dir: -1 | 1) {
    const index = active.findIndex((p) => p.id === place.id);
    const target = index + dir;
    if (index < 0 || target < 0 || target >= active.length) return;
    const ids = active.map((p) => p.id);
    [ids[index], ids[target]] = [ids[target] as string, ids[index] as string];
    reorderPlaces(household.id, ids).catch((e: Error) =>
      toast(`לא הצלחנו לסדר מחדש: ${e.message}`, 'error'),
    );
  }

  function add(event: FormEvent) {
    event.preventDefault();
    const parsed = placeInputSchema.safeParse({ label: draft.label, icon: null });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'בדקו את הפרטים');
      return;
    }
    setError(null);
    addPlace(household.id, parsed.data, nextOrder).catch((e: Error) =>
      toast(`לא הצלחנו להוסיף מקום: ${e.message}`, 'error'),
    );
    setDraft(EMPTY);
    setAdding(false);
  }

  function startEdit(place: Place) {
    setEditingId(place.id);
    setEditDraft({ label: place.label });
    setError(null);
  }

  function saveEdit(event: FormEvent, place: Place) {
    event.preventDefault();
    const parsed = placeInputSchema.safeParse({ label: editDraft.label, icon: null });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'בדקו את הפרטים');
      return;
    }
    setError(null);
    updatePlace(household.id, place.id, {
      label: parsed.data.label,
      icon: parsed.data.icon,
    }).catch((e: Error) => toast(`לא הצלחנו לשמור: ${e.message}`, 'error'));
    setEditingId(null);
  }

  function setArchived(place: Place, value: boolean) {
    updatePlace(household.id, place.id, { archived: value }).catch((e: Error) =>
      toast(`לא הצלחנו לעדכן: ${e.message}`, 'error'),
    );
  }

  function remove(place: Place) {
    if (!window.confirm(`למחוק את ״${place.label}״? רשומות קודמות ישמרו את השם.`)) return;
    deletePlace(household.id, place.id).catch((e: Error) =>
      toast(`לא הצלחנו למחוק: ${e.message}`, 'error'),
    );
  }

  return (
    <section aria-labelledby="places-heading" className="flex flex-col gap-3">
      <SectionHeading
        id="places-heading"
        action={
          !adding && (
            <Button variant="ghost" size="sm" onClick={() => setAdding(true)}>
              הוספה
            </Button>
          )
        }
      >
        מקומות בבית
      </SectionHeading>

      <Card className="flex flex-col gap-3">
        {error ? <ErrorNote>{error}</ErrorNote> : null}

        {adding && (
          <form
            onSubmit={add}
            className="flex flex-col gap-2.5 rounded-control border border-line p-3"
          >
            <input
              aria-label="שם המקום"
              className={inputClass}
              placeholder="למשל: מרפסת"
              maxLength={40}
              autoFocus
              value={draft.label}
              onChange={(e) => setDraft({ label: e.target.value })}
            />
            <div className="flex gap-2">
              <Button type="submit" className="flex-1">
                הוספת מקום
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setAdding(false);
                  setDraft(EMPTY);
                  setError(null);
                }}
              >
                ביטול
              </Button>
            </div>
          </form>
        )}

        {active.length === 0 ? (
          <EmptyState
            title="עוד אין מקומות"
            hint="הוסיפו איפה שג׳ואי עושה בדרך כלל."
            pose="find"
          />
        ) : (
          <ul className="flex flex-col">
            {active.map((place, i) =>
              editingId === place.id ? (
                <li key={place.id} className="border-t border-line first:border-t-0">
                  <form
                    onSubmit={(e) => saveEdit(e, place)}
                    className="flex flex-col gap-2.5 py-3"
                  >
                    <input
                      aria-label="שם המקום"
                      className={inputClass}
                      maxLength={40}
                      value={editDraft.label}
                      onChange={(e) => setEditDraft({ label: e.target.value })}
                    />
                    <div className="flex gap-2">
                      <Button type="submit" className="flex-1">
                        שמירה
                      </Button>
                      <Button variant="secondary" onClick={() => setEditingId(null)}>
                        ביטול
                      </Button>
                    </div>
                    <button
                      type="button"
                      className="self-start text-sm font-semibold text-danger underline"
                      onClick={() => {
                        setArchived(place, true);
                        setEditingId(null);
                      }}
                    >
                      להעביר לארכיון במקום
                    </button>
                  </form>
                </li>
              ) : (
                <PlaceRow
                  key={place.id}
                  place={place}
                  first={i === 0}
                  last={i === active.length - 1}
                  onMove={(dir) => move(place, dir)}
                  onEdit={() => startEdit(place)}
                />
              ),
            )}
          </ul>
        )}
      </Card>

      {archived.length > 0 && (
        <Card className="flex flex-col gap-2">
          <h3 className="text-[12.5px] font-bold text-ink-muted">בארכיון</h3>
          <ul className="flex flex-col">
            {archived.map((place) => (
              <li
                key={place.id}
                className="flex items-center gap-2 border-t border-line py-2.5 first:border-t-0"
              >
                <span
                  aria-hidden="true"
                  className="grid size-9 shrink-0 place-items-center rounded-[0.6rem] bg-surface-sunken text-ink-muted opacity-60"
                >
                  <PinIcon size={18} />
                </span>
                <span className="flex-1 truncate font-medium text-ink-muted">
                  {place.label}
                </span>
                <Button
                  variant="ghost"
                  size="link"
                  onClick={() => setArchived(place, false)}
                >
                  שחזור
                </Button>
                <Button
                  variant="ghost"
                  size="link"
                  className="text-danger"
                  onClick={() => remove(place)}
                >
                  מחיקה
                </Button>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </section>
  );
}
