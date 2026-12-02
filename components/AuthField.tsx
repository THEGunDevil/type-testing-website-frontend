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
    // `group/field` lets the label and icon react when the input is focused
    <div className="group/field">
      <label
        htmlFor={id}
        className="mb-2 block text-xs font-medium uppercase tracking-wider text-gray-400 transition-colors duration-300 group-focus-within/field:text-amber-500"
      >
        {label}
      </label>

      <div
        className={`flex items-center gap-3 rounded-md border bg-gray-900 px-3.5 transition duration-300 focus-within:ring-2 ${
          error
            ? "border-red-400/60 focus-within:border-red-400 focus-within:ring-red-400/20"
            : "border-gray-500/30 hover:border-gray-500/60 focus-within:border-amber-600 focus-within:ring-amber-600/20"
        }`}
      >
        <Icon
          size={18}
          className="shrink-0 text-gray-500 transition-colors duration-300 group-focus-within/field:text-amber-500"
          aria-hidden="true"
        />

        <input
          {...inputProps}
          id={id}
          type={isPassword && visible ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          // The long [&:-webkit-autofill] classes stop Chrome's white autofill
          // background from clashing with the dark input.
          className="w-full bg-transparent py-3 text-sm text-gray-100 outline-none placeholder:text-gray-600 [&:-webkit-autofill]:shadow-[inset_0_0_0_1000px_#111827] [&:-webkit-autofill]:[-webkit-text-fill-color:#f3f4f6]"
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            className="-mr-1.5 shrink-0 cursor-pointer rounded p-1.5 text-gray-500 transition-colors duration-300 hover:text-amber-500 focus-visible:outline-2 focus-visible:outline-amber-500"
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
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