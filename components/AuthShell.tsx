import type { ReactNode } from "react";
import { CircleAlert, Loader2 } from "lucide-react";

// Sample line for the brand panel. One deliberate typo, like the real test.
const TYPED_BEFORE = "the quick br";
const TYPED_WRONG = "o";
const TYPED_AFTER = "wn fox ju";
const TYPING_REST = "mps over the lazy dog";

const SAMPLE_STATS = [
  { label: "WPM", value: "64" },
  { label: "Accuracy", value: "97%" },
  { label: "Errors", value: "1" },
];

/* ---------------- Page layout ---------------- */

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <main className="grid min-h-screen grid-cols-1 bg-gray-800 font-jetbrains text-gray-300 lg:grid-cols-2">
      {" "}
      {/* Brand panel: a sample typing session (desktop only) */}
      <aside className="relative hidden overflow-hidden border-r-2 border-gray-500/30 lg:flex lg:flex-col lg:justify-center lg:px-16 lg:pb-12 lg:pt-28 xl:px-24">
        {/* Soft amber glow + faded dot grid, purely decorative */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_45%_at_25%_15%,rgba(180,83,9,0.28),transparent_70%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(156,163,175,0.18)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]"
        />

        <div className="relative mx-auto w-full max-w-md">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-amber-600">
            {"{ typing practice }"}
          </p>

          {/* Decorative sample session */}
          <div
            aria-hidden="true"
            className="mt-6 overflow-hidden rounded-md border-2 border-gray-500/30 bg-gray-900/70 shadow-2xl shadow-black/40 ring-1 ring-inset ring-white/5"
          >
            <div className="flex items-center justify-between border-b border-gray-500/20 px-4 py-2.5 text-xs text-gray-500">
              <span className="flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-gray-600" />
                <span className="h-2.5 w-2.5 rounded-full bg-gray-600" />
                <span className="h-2.5 w-2.5 rounded-full bg-gray-600" />
              </span>
              <span>sample session · 30s</span>
            </div>

            <p className="p-5 text-xl leading-relaxed xl:text-2xl">
              <span className="text-gray-200">{TYPED_BEFORE}</span>
              <span className="text-red-400 underline decoration-red-400/60 underline-offset-4">
                {TYPED_WRONG}
              </span>
              <span className="text-gray-200">{TYPED_AFTER}</span>
              <span className="mx-px inline-block h-6 w-0.5 translate-y-1 bg-amber-500 motion-safe:animate-pulse" />
              <span className="text-gray-600">{TYPING_REST}</span>
            </p>

            <dl className="grid grid-cols-3 divide-x divide-gray-500/20 border-t border-gray-500/20">
              {SAMPLE_STATS.map((stat) => (
                <div key={stat.label} className="px-4 py-3">
                  <dt className="text-[10px] uppercase tracking-wider text-gray-500">
                    {stat.label}
                  </dt>
                  <dd className="mt-1 text-lg font-bold tabular-nums text-amber-500">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <p className="mt-8 text-sm leading-relaxed text-gray-400">
            Short daily sessions beat long occasional ones. Pick up where you
            left off.
          </p>
          <p className="mt-4 text-xs text-gray-500">
            Your progress is saved to your account.
          </p>
        </div>
      </aside>
      {/* Form panel */}
      <section className="flex min-w-0 items-center justify-center px-4 pb-12 pt-24 sm:px-8">
        <div className="relative w-full min-w-0 max-w-md rounded-md border-2 border-gray-500/30 bg-gray-900/40 p-6 shadow-2xl shadow-black/30 sm:p-8">
          {/* Amber hairline across the top edge */}
          <div
            aria-hidden="true"
            className="absolute inset-x-8 top-0 h-px bg-[linear-gradient(to_right,transparent,#d97706,transparent)]"
          />

          <div className="mb-8">
            <h1 className="text-2xl font-bold leading-tight text-amber-600 sm:text-3xl">
              {title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-gray-400">
              {subtitle}
            </p>
          </div>

          {children}

          <p className="mt-8 border-t border-gray-500/20 pt-6 text-sm text-gray-400">
            {footer}
          </p>
        </div>
      </section>
    </main>
  );
}

/* ---------------- Error message ---------------- */

export function AuthError({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <p
      role="alert"
      className="flex items-start gap-2.5 rounded-md border border-red-400/40 bg-red-950/30 p-3 text-sm text-red-400"
    >
      <CircleAlert size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

/* ---------------- Submit button ---------------- */

export function AuthSubmit({
  type,
  pending,
  label,
  pendingLabel,
  AddedClassName,
  onClick,
}: {
  type: "submit" | "button";
  pending: boolean;
  label: string;
  pendingLabel: string;
  AddedClassName: string;
  onClick?: () => void;
}) {
  return (
    <button
      type={type}
      disabled={pending}
      onClick={onClick}
      className={`group flex w-full cursor-pointer items-center justify-center gap-3 rounded-md py-3 text-sm font-bold text-gray-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_8px_24px_-8px_rgba(217,119,6,0.6)] transition duration-300 hover:bg-amber-500 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_10px_30px_-6px_rgba(245,158,11,0.7)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 ${AddedClassName}`}
    >
      {pending ? (
        <>
          <Loader2 size={18} className="motion-safe:animate-spin" />
          {pendingLabel}
        </>
      ) : (
        <>
          {/* The app's { } motif: the braces slide apart on hover */}
          <span
            aria-hidden="true"
            className="text-gray-950/50 transition-transform duration-300 group-hover:-translate-x-1"
          >
            {"{"}
          </span>
          {label}
          <span
            aria-hidden="true"
            className="text-gray-950/50 transition-transform duration-300 group-hover:translate-x-1"
          >
            {"}"}
          </span>
        </>
      )}
    </button>
  );
}
