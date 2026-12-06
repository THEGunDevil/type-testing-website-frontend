"use client";

import { Fragment, forwardRef, useEffect, useId, useRef } from "react";
import { OTPInput, REGEXP_ONLY_DIGITS, type SlotProps } from "input-otp";

type AuthCodeInputProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Called once when the last digit is entered (typed, pasted or autofilled). */
  onComplete?: (value: string) => void;
  length?: number;
  /** Digits per visual group, e.g. 3 renders 123 - 456. */
  groupSize?: number;
  hint?: string;
  error?: string;
  success?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
};

function canAnimate() {
  return (
    typeof window !== "undefined" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/* ---------------- One visual slot ---------------- */

function Slot({
  char,
  isActive,
  hasFakeCaret,
  error,
  success,
}: SlotProps & { error: boolean; success: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const previousChar = useRef(char);
  const filled = char !== null;

  // A small "pop" when a digit lands in this slot
  useEffect(() => {
    if (char && !previousChar.current && canAnimate()) {
      ref.current?.animate(
        [
          { transform: "scale(0.85)", opacity: 0.5 },
          { transform: "scale(1.06)", opacity: 1, offset: 0.6 },
          { transform: "scale(1)", opacity: 1 },
        ],
        { duration: 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
    }
    previousChar.current = char;
  }, [char]);

  const tone = success
    ? "border-emerald-400/60 bg-emerald-950/20 text-emerald-400"
    : error
      ? `border-red-400/60 text-red-400 ${isActive ? "ring-2 ring-red-400/20" : ""}`
      : isActive
        ? "border-amber-600 text-amber-500 ring-2 ring-amber-600/20 shadow-[0_0_24px_-8px_rgba(217,119,6,0.7)]"
        : filled
          ? "border-gray-500/50 text-amber-500"
          : "border-gray-500/30 text-amber-500";

  return (
    <div
      ref={ref}
      className={`flex h-12 min-w-0 flex-1 items-center justify-center rounded-md border bg-gray-900 text-xl font-bold tabular-nums transition-[border-color,box-shadow,background-color,color] duration-200 sm:h-14 sm:text-2xl ${tone}`}
    >
      {char ? (
        char
      ) : hasFakeCaret ? (
        <span className="h-6 w-0.5 rounded-full bg-amber-500 motion-safe:animate-pulse" />
      ) : (
        <span className="h-1 w-1 rounded-full bg-gray-700" />
      )}
    </div>
  );
}

/* ---------------- The input ---------------- */

/**
 * One-time-code input built on `input-otp`, the library behind shadcn/ui's
 * InputOTP. It renders ONE real input with decorative slots on top, and it
 * handles paste, SMS/email autofill, mobile keyboards, and password-manager
 * badges. The `ref` points at the real input.
 */
export const AuthCodeInput = forwardRef<HTMLInputElement, AuthCodeInputProps>(
  function AuthCodeInput(
    {
      label,
      value,
      onChange,
      onComplete,
      length = 6,
      groupSize = 3,
      hint,
      error,
      success,
      disabled,
      autoFocus,
    },
    ref,
  ) {
    const id = useId();
    const messageId = `${id}-message`;
    const rowRef = useRef<HTMLDivElement>(null);
    const message = error ?? hint;

    // Shake the row when an error appears
    useEffect(() => {
      if (!error || !canAnimate()) return;
      rowRef.current?.animate(
        [
          { transform: "translateX(0)" },
          { transform: "translateX(-8px)" },
          { transform: "translateX(7px)" },
          { transform: "translateX(-5px)" },
          { transform: "translateX(3px)" },
          { transform: "translateX(0)" },
        ],
        { duration: 380, easing: "ease-out" },
      );
    }, [error]);

    return (
      // `group/field` matches AuthField so the label reacts to focus
      <div className="group/field">
        <label
          htmlFor={id}
          className="mb-2 block text-xs font-medium uppercase tracking-wider text-gray-400 transition-colors duration-300 group-focus-within/field:text-amber-500"
        >
          {label}
        </label>

        <div ref={rowRef}>
          <OTPInput
            ref={ref}
            id={id}
            maxLength={length}
            value={value}
            onChange={onChange}
            onComplete={onComplete}
            pattern={REGEXP_ONLY_DIGITS}
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus={autoFocus}
            // readOnly (not disabled) so the keyboard and focus stay put
            readOnly={disabled}
            aria-invalid={error ? true : undefined}
            aria-describedby={message ? messageId : undefined}
            containerClassName={`flex w-full items-center gap-2 transition-opacity duration-300 sm:gap-2.5 ${
              disabled && !success ? "opacity-60" : ""
            }`}
            render={({ slots }) => (
              <>
                {slots.map((slot, i) => (
                  <Fragment key={i}>
                    {i > 0 && i % groupSize === 0 && (
                      <span
                        aria-hidden="true"
                        className="mx-0.5 h-0.5 w-2 shrink-0 rounded-full bg-gray-600 sm:w-3"
                      />
                    )}
                    <Slot {...slot} error={!!error} success={!!success} />
                  </Fragment>
                ))}
              </>
            )}
          />
        </div>

        {message && (
          <p
            id={messageId}
            role={error ? "alert" : undefined}
            className={`mt-2 text-xs ${error ? "text-red-400" : "text-gray-400"}`}
          >
            {message}
          </p>
        )}
      </div>
    );
  },
);