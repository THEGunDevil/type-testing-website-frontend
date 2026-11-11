import type { ReactNode } from "react";
import { ArrowRight, Loader2 } from "lucide-react";

const SAMPLE_TYPED = "the quick brown fox ju";
const SAMPLE_REST = "mps over the lazy dog";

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
    <main className="grid min-h-screen bg-gray-950 text-white lg:grid-cols-2">
      {/* Brand panel: a typing line caught mid-sentence */}
      <aside className="hidden flex-col justify-between border-r border-gray-800 bg-gray-900/50 p-12 lg:flex">
        <span className="font-jetbrains text-xl font-bold text-amber-500">
          TypeType
        </span>

        <div className="max-w-md">
          <p
            className="font-jetbrains text-3xl leading-relaxed"
            aria-hidden="true"
          >
            <span className="text-gray-200">{SAMPLE_TYPED}</span>
            <span className="mx-px inline-block h-7 w-0.5 translate-y-1 bg-amber-500 motion-safe:animate-pulse" />
            <span className="text-gray-600">{SAMPLE_REST}</span>
          </p>
          <p className="mt-6 text-sm text-gray-400">
            Short daily sessions beat long occasional ones. Pick up where you
            left off.
          </p>
        </div>

        <span className="text-xs text-gray-600">
          Your progress is saved to your account.
        </span>
      </aside>

      {/* Form panel */}
      <section className="flex items-center justify-center px-4 py-16 sm:px-8">
        <div className="w-full max-w-md">
          <span className="mb-10 block text-center font-jetbrains text-xl font-bold text-amber-500 lg:hidden">
            TypeType
          </span>

          <div className="mb-8">
            <h1 className="font-jetbrains text-3xl font-bold text-white">
              {title}
            </h1>
            <p className="mt-3 text-sm text-gray-400">{subtitle}</p>
          </div>

          {children}

          <p className="mt-8 text-sm text-gray-400">{footer}</p>
        </div>
      </section>
    </main>
  );
}

export function AuthError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="rounded-lg border border-red-900 bg-red-950/50 p-3 text-sm text-red-400"
    >
      {message}
    </p>
  );
}

export function AuthSubmit({
  pending,
  label,
  pendingLabel,
}: {
  pending: boolean;
  label: string;
  pendingLabel: string;
}) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex w-full items-center justify-center gap-2 rounded-lg bg-amber-600 py-3 font-bold text-gray-950 transition hover:bg-amber-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? (
        <>
          <Loader2 size={18} className="motion-safe:animate-spin" />
          {pendingLabel}
        </>
      ) : (
        <>
          {label}
          <ArrowRight size={18} />
        </>
      )}
    </button>
  );
}