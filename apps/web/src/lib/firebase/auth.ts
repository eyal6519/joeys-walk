import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  isSignInWithEmailLink,
  sendSignInLinkToEmail,
  signInWithEmailAndPassword,
  signInWithEmailLink,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';

import { isPreview } from '@/lib/preview';

import { getFirebaseAuth } from './client';

const EMAIL_STORAGE_KEY = 'walklogger.emailForSignIn';

export async function signInWithGoogle(): Promise<void> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  await signInWithPopup(getFirebaseAuth(), provider);
}

/** Sends a passwordless sign-in link. The email is remembered to complete sign-in on this device. */
export async function sendEmailLink(email: string, returnPath: string): Promise<void> {
  const url = `${window.location.origin}${returnPath}`;
  await sendSignInLinkToEmail(getFirebaseAuth(), email, { url, handleCodeInApp: true });
  window.localStorage.setItem(EMAIL_STORAGE_KEY, email);
}

export function isEmailLinkUrl(href: string): boolean {
  // Preview mode has no Firebase app at all; the page still renders.
  if (isPreview()) return false;
  return isSignInWithEmailLink(getFirebaseAuth(), href);
}

export function getRememberedEmail(): string | null {
  return window.localStorage.getItem(EMAIL_STORAGE_KEY);
}

/** Completes link sign-in. Throws if the email is wrong or the link is expired or used. */
export async function completeEmailLinkSignIn(
  email: string,
  href: string,
): Promise<void> {
  await signInWithEmailLink(getFirebaseAuth(), email, href);
  window.localStorage.removeItem(EMAIL_STORAGE_KEY);
}

export async function signOut(): Promise<void> {
  await firebaseSignOut(getFirebaseAuth());
}

/**
 * Local development only: signs into the Auth emulator with a fixed demo
 * account so the app is usable without Google sign-in or email. Never reached
 * against production because the sign-in button that calls it is hidden unless
 * `NEXT_PUBLIC_USE_EMULATORS=true`.
 */
export async function signInForLocalDemo(): Promise<void> {
  const auth = getFirebaseAuth();
  const email = 'demo@joey.local';
  const password = 'joey-demo-password';
  try {
    await signInWithEmailAndPassword(auth, email, password);
  } catch {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credential.user, { displayName: 'אורח' });
  }
}

/** Turns Firebase auth error codes into something a human can act on. */
export function describeAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';
  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'ההתחברות בוטלה.';
    case 'auth/popup-blocked':
      return 'הדפדפן חסם את חלון ההתחברות. אפשרו חלונות קופצים ונסו שוב.';
    case 'auth/invalid-email':
      return 'כתובת האימייל לא נראית תקינה.';
    case 'auth/expired-action-code':
      return 'הקישור פג. בקשו קישור חדש.';
    case 'auth/invalid-action-code':
      return 'הקישור לא תקין או שכבר נוצל. בקשו קישור חדש.';
    case 'auth/network-request-failed':
      return 'אין חיבור. בדקו את הרשת ונסו שוב.';
    case 'auth/too-many-requests':
      return 'יותר מדי ניסיונות. המתינו כמה דקות ונסו שוב.';
    case 'auth/operation-not-allowed':
      return 'שיטת ההתחברות הזו עוד לא הופעלה בקונסולת Firebase.';
    case 'auth/unauthorized-domain':
      return 'הדומיין הזה לא מאושר להתחברות בקונסולת Firebase.';
    default:
      return error instanceof Error ? error.message : 'משהו השתבש. נסו שוב.';
  }
}
