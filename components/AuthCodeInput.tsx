"use client";

import {
  useId,
  useRef,
  type ChangeEvent,
  type ClipboardEvent,
  type KeyboardEvent,
} from "react";

type AuthCodeInputProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  length?: number;
  hint?: string;
  error?: string;
  disabled?: boolean;
  autoFocus?: boolean;
};

export function AuthCodeInput({
  label,
  value,
  onChange,
  length = 6,
  hint,
  error,
  disabled,
  autoFocus,
}: AuthCodeInputProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const messageId = `${id}-message`;
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const message = error ?? hint;
  const digits = Array.from({ length }, (_, i) => value[i] ?? "");

  function focusAt(index: number) {
    refs.current[Math.min(Math.max(index, 0), length - 1)]?.focus();
  }

  function handleChange(index: number, e: ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value.replace(/\D/g, "");
    if (!raw) return;

    // One digit replaces this box. More than one (SMS autofill or a pasted
    // value that landed in a single box) fills forward from this box.
    const next =
      raw.length === 1
        ? value.slice(0, index) + raw + value.slice(index + 1)
        : value.slice(0, index) + raw;

    const trimmed = next.slice(0, length);
    onChange(trimmed);
    focusAt(trimmed.length >= length ? length - 1 : trimmed.length);
  }

  function handleKeyDown(index: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace") {
      e.preventDefault();
      if (digits[index]) {
        onChange(value.slice(0, index) + value.slice(index + 1));
      } else if (index > 0) {
        onChange(value.slice(0, index - 1) + value.slice(index));
        focusAt(index - 1);
      }
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusAt(index - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      focusAt(index + 1);
    }
  }

  function handlePaste(e: ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, length);
    if (!pasted) return;
    onChange(pasted);
    focusAt(pasted.length >= length ? length - 1 : pasted.length);
  }

  return (
    // `group/field` matches AuthField so the label reacts to focus
    <div className="group/field">
      <p
        id={labelId}
        className="mb-2 block text-xs font-medium uppercase tracking-wider text-gray-400 transition-colors duration-300 group-focus-within/field:text-amber-500"
      >
        {label}
      </p>

      <div
        role="group"
        aria-labelledby={labelId}
        aria-describedby={message ? messageId : undefined}
        className="flex gap-2 sm:gap-3"
      >
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(el) => {
              refs.current[index] = el;
            }}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            autoFocus={autoFocus && index === 0}
            disabled={disabled}
            value={digit}
            aria-label={`Digit ${index + 1} of ${length}`}
            aria-invalid={error ? true : undefined}
            onChange={(e) => handleChange(index, e)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={handlePaste}
            onFocus={(e) => {
              // Always continue at the first empty box, and select so typing replaces
              if (index > value.length) focusAt(value.length);
              else e.target.select();
            }}
            className={`h-12 w-full min-w-0 rounded-md border bg-gray-900 text-center text-xl font-bold tabular-nums text-amber-500 outline-none transition duration-300 focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 sm:h-14 ${
              error
                ? "border-red-400/60 focus:border-red-400 focus:ring-red-400/20"
                : "border-gray-500/30 hover:border-gray-500/60 focus:border-amber-600 focus:ring-amber-600/20"
            } [&:-webkit-autofill]:shadow-[inset_0_0_0_1000px_#111827] [&:-webkit-autofill]:[-webkit-text-fill-color:#f59e0b]`}
          />
        ))}
      </div>

      {message && (
        <p
          id={messageId}
          role={error ? "alert" : undefined}
          className={`mt-1.5 text-xs ${error ? "text-red-400" : "text-gray-400"}`}
        >
          {message}
        </p>
      )}
    </div>
  );
}