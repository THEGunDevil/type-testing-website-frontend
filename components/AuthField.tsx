"use client";

import { useId, useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff, type LucideIcon } from "lucide-react";

type AuthFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "className"> & {
  label: string;
  icon: LucideIcon;
  hint?: string;
  error?: string;
};

export function AuthField({
  label,
  icon: Icon,
  hint,
  error,
  type = "text",
  ...inputProps
}: AuthFieldProps) {
  const id = useId();
  const messageId = `${id}-message`;
  const [visible, setVisible] = useState(false);

  const isPassword = type === "password";
  const message = error ?? hint;

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-medium text-gray-300"
      >
        {label}
      </label>

      <div
        className={`flex items-center gap-3 rounded-lg border bg-gray-950 px-4 transition focus-within:ring-2 ${
          error
            ? "border-red-700 focus-within:border-red-500 focus-within:ring-red-500/20"
            : "border-gray-700 focus-within:border-amber-500 focus-within:ring-amber-500/20"
        }`}
      >
        <Icon size={18} className="shrink-0 text-gray-500" aria-hidden />

        <input
          {...inputProps}
          id={id}
          type={isPassword && visible ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-gray-600"
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            className="shrink-0 rounded p-1 text-gray-500 transition hover:text-gray-300 focus-visible:outline-2 focus-visible:outline-amber-500"
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>

      {message && (
        <p
          id={messageId}
          role={error ? "alert" : undefined}
          className={`mt-1.5 text-xs ${error ? "text-red-400" : "text-gray-500"}`}
        >
          {message}
        </p>
      )}
    </div>
  );
}