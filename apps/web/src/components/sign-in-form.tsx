'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';

import { siteConfig } from '@walklogger/shared';

import {
  completeEmailLinkSignIn,
  describeAuthError,
  getRememberedEmail,
  isEmailLinkUrl,
  sendEmailLink,
  signInForLocalDemo,
  signInWithGoogle,
} from '@/lib/firebase/auth';
import { isEmulatorMode } from '@/lib/firebase/client';
import { useAuth } from '@/providers/auth-provider';

import { TextField } from './form';
import { GoogleIcon, MailIcon } from './icons';
import { JoeyMark } from './joey';
import { Button, Card, ErrorNote, Spinner } from './ui';

/** Only same-site relative paths are allowed as a post-login target (no open redirects). */
export function safeNext(value: string | null): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\'))
    return '/';
  return value;
}

export function SignInForm() {
  const router = useRouter();
  const params = useSearchParams();
  const auth = useAuth();
  const next = safeNext(params.get('next'));

  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  // Returning from the emailed link is detected once, during the first render, so
  // the effect below never has to set state synchronously.
  const [linkReturn] = useState(() => {
    if (typeof window === 'undefined' || !isEmailLinkUrl(window.location.href))
      return null;
    return { href: window.location.href, remembered: getRememberedEmail() };
  });
  const [finishing, setFinishing] = useState(() => Boolean(linkReturn?.remembered));
  const [needsEmail] = useState(() => Boolean(linkReturn && !linkReturn.remembered));

  useEffect(() => {
    if (!linkReturn?.remembered) return;
    completeEmailLinkSignIn(linkReturn.remembered, linkReturn.href).catch((e) => {
      setError(describeAuthError(e));
      setFinishing(false);
    });
  }, [linkReturn]);

  useEffect(() => {
    if (auth.status === 'signed-in') router.replace(next);
  }, [auth.status, next, router]);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(describeAuthError(e));
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setError('כתבו כתובת אימייל.');
      return;
    }
    if (needsEmail) {
      void run(async () => {
        await completeEmailLinkSignIn(trimmed, window.location.href);
      });
      return;
    }
    void run(async () => {
      await sendEmailLink(trimmed, `/sign-in?next=${encodeURIComponent(next)}`);
      setSent(true);
    });
  }

  if (auth.status === 'loading' || finishing || auth.status === 'signed-in') {
    return <Spinner label="מחברים אותך" />;
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-6 px-5 py-10">
      <header className="flex flex-col items-center gap-3 text-center">
        <span
          aria-hidden="true"
          className="grid size-20 place-items-center rounded-[1.6rem] bg-brand-soft shadow-sticker"
        >
          <JoeyMark size={62} />
        </span>
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-[28px] font-extrabold tracking-tight">
            {siteConfig.name}
          </h1>
          <p className="text-ink-muted">{siteConfig.tagline}</p>
        </div>
      </header>

      <Card className="flex flex-col gap-4">
        <Button
          variant="secondary"
          disabled={busy}
          onClick={() => void run(signInWithGoogle)}
        >
          <GoogleIcon size={20} />
          המשך עם Google
        </Button>

        {isEmulatorMode() && (
          <Button
            variant="ghost"
            disabled={busy}
            onClick={() => void run(signInForLocalDemo)}
          >
            חשבון בדיקה מקומי
          </Button>
        )}

        <div
          className="flex items-center gap-3 text-xs text-ink-muted"
          aria-hidden="true"
        >
          <span className="h-px flex-1 bg-line" />
          או
          <span className="h-px flex-1 bg-line" />
        </div>

        {sent ? (
          <p role="status" className="text-sm">
            שלחנו קישור ל־<strong>{email.trim()}</strong>. אפשר לסגור את הלשונית ולפתוח את
            הקישור במכשיר הזה.
          </p>
        ) : (
          <form onSubmit={onSubmit} className="flex flex-col gap-3" noValidate>
            <TextField
              label={needsEmail ? 'אימייל לאישור ההתחברות' : 'אימייל'}
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              hint={needsEmail ? undefined : 'נשלח לכם קישור. בלי סיסמה לזכור.'}
            />
            <Button type="submit" disabled={busy}>
              <MailIcon size={19} />
              {needsEmail ? 'סיום ההתחברות' : 'שלחו לי קישור התחברות'}
            </Button>
          </form>
        )}

        {error ? <ErrorNote>{error}</ErrorNote> : null}
      </Card>
    </div>
  );
}
