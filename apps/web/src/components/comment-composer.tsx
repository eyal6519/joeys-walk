'use client';

import { useId, useState, type FormEvent } from 'react';

import { commentInputSchema } from '@walklogger/shared';

import { PawIcon, SendIcon } from './icons';

/**
 * The line that replaces the family group chat: one always-visible field on the
 * running walk. Enter sends, the field clears, and a small paw stamp confirms
 * that the family has it — inline, not a toast, so the confirmation lives where
 * the words were typed.
 */
export function CommentComposer({
  onSend,
  placeholder = 'מה קרה בדרך?',
  label = 'הוספת עדכון לטיול',
}: {
  onSend: (text: string) => void;
  placeholder?: string;
  label?: string;
}) {
  const id = useId();
  const [text, setText] = useState('');
  const [stamped, setStamped] = useState(0);

  function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = commentInputSchema.safeParse({ text });
    if (!parsed.success) return;
    onSend(parsed.data.text);
    setText('');
    setStamped((n) => n + 1);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-1.5">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div className="flex items-center gap-2 rounded-full border border-line-strong bg-surface-raised py-1 ps-4 pe-1 focus-within:border-brand-strong focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-brand-strong">
        <input
          id={id}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder}
          maxLength={500}
          enterKeyHint="send"
          autoComplete="off"
          className="min-h-10 min-w-0 flex-1 bg-transparent text-[15px] font-medium text-ink outline-none placeholder:text-ink-muted"
        />
        <button
          type="submit"
          disabled={text.trim().length === 0}
          aria-label="שליחה למשפחה"
          className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-strong text-on-brand transition-[transform,filter] duration-150 hover:brightness-110 active:scale-95 disabled:pointer-events-none disabled:opacity-35"
        >
          <SendIcon size={18} />
        </button>
      </div>
      <div className="min-h-5 px-2" aria-live="polite">
        {stamped > 0 ? (
          <span
            key={stamped}
            className="animate-stamp inline-flex items-center gap-1 text-[12px] font-bold text-live"
          >
            <PawIcon size={13} />
            נשלח למשפחה
          </span>
        ) : null}
      </div>
    </form>
  );
}
