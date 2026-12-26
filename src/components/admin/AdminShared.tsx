import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import type { ReactNode } from 'react';

export function AdminCard({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6">
      <div className="flex flex-col gap-3 border-b border-border-subtle pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-bold text-espresso">{title}</h3>
          {description && (
            <p className="mt-0.5 text-xs leading-relaxed text-text-secondary">{description}</p>
          )}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      <div className="mt-5">{children}</div>
    </div>
  );
}

export function FieldLabel({
  htmlFor,
  label,
  hint,
}: {
  htmlFor?: string;
  label: string;
  hint?: string;
}) {
  return (
    <div className="mb-1.5 flex items-baseline justify-between gap-2">
      <label htmlFor={htmlFor} className="text-xs font-bold text-espresso">
        {label}
      </label>
      {hint && <span className="text-[11px] text-text-muted">{hint}</span>}
    </div>
  );
}

export const INPUT_CLS =
  'block min-h-[42px] w-full rounded-lg border border-border-subtle bg-slate-band/60 px-3.5 py-2 text-sm text-espresso placeholder:text-text-muted/70 transition-colors focus:border-gold focus:bg-surface focus:outline-none focus:ring-2 focus:ring-gold/25';

export const TEXTAREA_CLS =
  'block w-full rounded-lg border border-border-subtle bg-slate-band/60 px-3.5 py-2.5 text-sm leading-relaxed text-espresso placeholder:text-text-muted/70 transition-colors focus:border-gold focus:bg-surface focus:outline-none focus:ring-2 focus:ring-gold/25';

export function SaveButton({
  saving,
  label = 'Save Changes',
  onClick,
  type = 'button',
  disabled = false,
}: {
  saving: boolean;
  label?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={saving || disabled}
      className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-emerald-deep px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-emerald-rich disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed"
    >
      {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
      {saving ? 'Saving...' : label}
    </button>
  );
}

export function StatusBanner({
  kind,
  message,
}: {
  kind: 'success' | 'error';
  message: string;
}) {
  if (kind === 'success') {
    return (
      <div
        role="status"
        className="flex items-center gap-2 rounded-xl border border-emerald-deep/20 bg-emerald-deep/5 px-4 py-2.5 text-xs font-semibold text-emerald-deep"
      >
        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{message}</span>
      </div>
    );
  }
  return (
    <div
      role="alert"
      className="flex items-center gap-2 rounded-xl border border-crimson/30 bg-crimson-soft px-4 py-2.5 text-xs font-semibold text-crimson"
    >
      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
