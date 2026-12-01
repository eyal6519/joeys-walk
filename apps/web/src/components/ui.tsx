import type { ButtonHTMLAttributes, ReactNode } from 'react';

import { Joey, type JoeyPose } from './joey';

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';
export type ButtonSize = 'md' | 'sm' | 'link' | 'icon';

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-brand-strong text-on-brand shadow-card hover:brightness-110',
  secondary: 'border border-line-strong bg-surface-raised text-ink hover:bg-brand-soft',
  danger: 'bg-danger text-white hover:brightness-110',
  ghost: 'text-ink-soft hover:bg-brand-soft hover:text-ink',
};

// Sizes own the padding and min-height. Callers that pass their own px/min-h
// classes are at the mercy of stylesheet order, so compact controls use a size
// instead of overriding the defaults.
const SIZES: Record<ButtonSize, string> = {
  md: 'min-h-12 px-5',
  sm: 'min-h-9 px-3 text-sm',
  link: 'min-h-9 px-0 text-sm',
  icon: 'size-9 p-0',
};

export function buttonClass(
  variant: Variant = 'primary',
  extra?: string,
  size: ButtonSize = 'md',
): string {
  return cx(
    'inline-flex items-center justify-center gap-2 rounded-control font-semibold',
    SIZES[size],
    'transition-[transform,filter,background-color] duration-150 active:scale-[0.98]',
    'disabled:pointer-events-none disabled:opacity-45',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-strong',
    VARIANTS[variant],
    extra,
  );
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: ButtonSize }) {
  return (
    <button type={type} className={buttonClass(variant, className, size)} {...props} />
  );
}

export const inputClass =
  'min-h-12 w-full rounded-control border border-line-strong bg-surface-raised px-4 text-ink ' +
  'placeholder:text-ink-muted focus-visible:border-brand-strong focus-visible:outline-2 ' +
  'focus-visible:outline-offset-1 focus-visible:outline-brand-strong';

export function Card({
  children,
  className,
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <div
      id={id}
      className={cx(
        'rounded-card border border-line bg-surface-raised p-5 shadow-card',
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Spinner({ label = 'Loading' }: { label?: string }) {
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-3 p-10 text-ink-muted"
    >
      <span
        aria-hidden="true"
        className="size-5 animate-spin rounded-full border-2 border-line-strong border-t-brand-strong"
      />
      <span className="text-sm font-medium">{label}…</span>
    </div>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="text-sm font-medium text-danger">
      {children}
    </p>
  );
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <header className="flex items-start justify-between gap-3">
      <div className="flex flex-col gap-0.5">
        <h1 className="text-[26px] font-extrabold leading-tight">{title}</h1>
        {subtitle ? (
          <p className="text-sm font-medium text-ink-muted">{subtitle}</p>
        ) : null}
      </div>
      {action}
    </header>
  );
}

/** A section heading with the space above it that separates it from the last. */
export function SectionHeading({
  children,
  action,
  id,
}: {
  children: ReactNode;
  action?: ReactNode;
  id?: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <h2 id={id} className="text-[13px] font-bold text-ink-muted">
        {children}
      </h2>
      {action}
    </div>
  );
}

export function EmptyState({
  title,
  hint,
  action,
  pose = 'sheepish',
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
  pose?: JoeyPose;
}) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-card border border-dashed border-line-strong px-8 py-8 text-center">
      <Joey pose={pose} size={96} animated={false} />
      <p className="font-bold">{title}</p>
      {hint ? <p className="max-w-xs text-sm text-ink-muted">{hint}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

/** A small pastel label: counts, roles, comment tallies. */
export function Pill({
  children,
  tone = 'neutral',
}: {
  children: ReactNode;
  tone?: 'neutral' | 'mint' | 'butter' | 'peach';
}) {
  const tones = {
    neutral: 'bg-surface-sunken text-ink-muted',
    mint: 'bg-[color-mix(in_oklab,var(--color-mint)_70%,var(--color-surface-raised))] text-ink-soft',
    butter:
      'bg-[color-mix(in_oklab,var(--color-butter)_70%,var(--color-surface-raised))] text-ink-soft',
    peach:
      'bg-[color-mix(in_oklab,var(--color-peach)_70%,var(--color-surface-raised))] text-ink-soft',
  } as const;
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold',
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}

/**
 * A two-or-more-way control for a mutually exclusive choice. Renders as a
 * single segmented track so the options read as one decision, not stacked
 * buttons. Built on native pressed buttons for keyboard and screen readers.
 */
export function Segmented<T extends string>({
  label,
  value,
  onChange,
  options,
  className,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: readonly { value: T; label: ReactNode }[];
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cx('grid gap-1 rounded-control bg-surface-sunken p-1', className)}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cx(
              'flex min-h-11 items-center justify-center gap-1.5 rounded-[0.6rem] px-2 text-center text-sm font-semibold leading-tight',
              'transition-colors duration-150',
              active
                ? 'bg-surface-raised text-ink shadow-card'
                : 'text-ink-muted hover:text-ink-soft',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
