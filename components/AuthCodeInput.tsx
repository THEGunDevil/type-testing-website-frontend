"use client";

import {
  Fragment,
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type ChangeEvent,
  type SyntheticEvent,
} from "react";

type AuthCodeInputProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Called once when the last digit is entered (typed or pasted). */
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

/**
 * One-time-code input.
 *
 * It is ONE real <input> (invisible, stretched over the slots) with decorative
 * slots drawn on top. Typing, deleting, pasting, mobile keyboards and SMS/email
 * autofill are all handled by the browser, which is what makes it reliable.
 * Six separate inputs cannot do that: Android backspace, iOS autofill and
 * paste all misbehave with them.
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
    const inputRef = useRef<HTMLInputElement>(null);
    const rowRef = useRef<HTMLDivElement>(null);
    const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
    const prevLength = useRef(value.length);
    const [focused, setFocused] = useState(false);

    // Let the parent focus the input (for example after "Resend")
    useImperativeHandle(ref, () => inputRef.current as HTMLInputElement, []);

    const message = error ?? hint;
    const activeIndex = Math.min(value.length, length - 1);

    // autoFocus can run before onFocus is wired up, so sync the state once
    useEffect(() => {
      if (document.activeElement === inputRef.current) setFocused(true);
    }, []);

    // A small "pop" on each newly filled slot
    useEffect(() => {
      const previous = prevLength.current;
      prevLength.current = value.length;
      if (value.length <= previous || !canAnimate()) return;

      for (let i = previous; i < value.length; i++) {
        slotRefs.current[i]?.animate(
          [
            { transform: "scale(0.85)", opacity: 0.5 },
            { transform: "scale(1.06)", opacity: 1, offset: 0.6 },
            { transform: "scale(1)", opacity: 1 },
          ],
          { duration: 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
        );
      }
    }, [value]);

    // Shake the whole row when an error appears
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

    function handleChange(e: ChangeEvent<HTMLInputElement>) {
      // Keep digits only. This also cleans pasted values like "123 456".
      const next = e.target.value.replace(/\D/g, "").slice(0, length);
      onChange(next);
      if (next.length === length && value.length !== length) {
        onComplete?.(next);
      }
    }

    // The caret always sits after the last digit, so the highlighted slot
    // always matches where the next digit will go.
    function keepCaretAtEnd(e: SyntheticEvent<HTMLInputElement>) {
      const el = e.currentTarget;
      const end = el.value.length;
      if (el.selectionStart !== end || el.selectionEnd !== end) {
        el.setSelectionRange(end, end);
      }
    }

    return (
      // `group/field` matches AuthField so the label reacts to focus
      <div className="group/field">
        <label
          htmlFor={id}
          className="mb-2 block text-xs font-medium uppercase tracking-wider text-gray-400 transition-colors duration-300 group-focus-within/field:text-amber-500"
        >
          {label}
        </label>

        <div ref={rowRef} className="relative">
          {/* The one real input. text-base keeps iOS from zooming on focus. */}
          <input
            ref={inputRef}
            id={id}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="one-time-code"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            autoFocus={autoFocus}
            // readOnly (not disabled) so the keyboard and focus stay put
            readOnly={disabled}
            value={value}
            aria-invalid={error ? true : undefined}
            aria-describedby={message ? messageId : undefined}
            onChange={handleChange}
            onSelect={keepCaretAtEnd}
            onFocus={(e) => {
              setFocused(true);
              keepCaretAtEnd(e);
            }}
            onBlur={() => setFocused(false)}
            className="absolute inset-0 z-10 h-full w-full cursor-text bg-transparent text-base opacity-0 outline-none"
          />

          {/* Decorative slots */}
          <div
            aria-hidden="true"
            className={`flex items-center gap-2 transition-opacity duration-300 sm:gap-2.5 ${
              disabled && !success ? "opacity-60" : ""
            }`}
          >
            {Array.from({ length }, (_, i) => {
              const char = value[i];
              const filled = char !== undefined;
              const active = focused && !disabled && i === activeIndex;
              const showCaret = active && i === value.length;

              const tone = success
                ? "border-emerald-400/60 bg-emerald-950/20 text-emerald-400"
                : error
                  ? `border-red-400/60 text-red-400 ${
                      active ? "ring-2 ring-red-400/20" : ""
                    }`
                  : active
                    ? "border-amber-600 text-amber-500 ring-2 ring-amber-600/20 shadow-[0_0_24px_-8px_rgba(217,119,6,0.7)]"
                    : filled
                      ? "border-gray-500/50 text-amber-500"
                      : "border-gray-500/30 text-amber-500";

              return (
                <Fragment key={i}>
                  {i > 0 && i % groupSize === 0 && (
                    <span className="mx-0.5 h-0.5 w-2 shrink-0 rounded-full bg-gray-600 sm:w-3" />
                  )}
                  <div
                    ref={(el) => {
                      slotRefs.current[i] = el;
                    }}
                    className={`flex h-12 min-w-0 flex-1 items-center justify-center rounded-md border bg-gray-900 text-xl font-bold tabular-nums transition-[border-color,box-shadow,background-color,color] duration-200 sm:h-14 sm:text-2xl ${tone}`}
                  >
                    {filled ? (
                      char
                    ) : showCaret ? (
                      <span className="h-6 w-0.5 rounded-full bg-amber-500 motion-safe:animate-pulse" />
                    ) : (
                      <span className="h-1 w-1 rounded-full bg-gray-700" />
                    )}
                  </div>
                </Fragment>
              );
            })}
          </div>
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