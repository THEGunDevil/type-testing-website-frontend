"use client";

import { useEffect, useRef } from "react";
import AnimatedBtn from "./ButtonStyleAnimation";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  loadingLabel?: string; // confirm button text while running
  isLoading?: boolean; // true while the confirmed action is running
  onConfirm: () => void;
  onCancel: () => void;
};

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  loadingLabel = "Please wait...",
  isLoading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Open/close the native <dialog> to match the `open` prop.
  // showModal() gives us the dark backdrop, focus trap and Esc key for free.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-message"
      // Esc pressed: ignore it while the action is running
      onCancel={(e) => {
        if (isLoading) e.preventDefault();
      }}
      // Dialog closed (Esc or dialog.close()): tell the parent
      onClose={onCancel}
      // Click on the dark backdrop closes it (the backdrop counts as the dialog itself)
      onClick={(e) => {
        if (e.target === e.currentTarget && !isLoading) onCancel();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-md border-2 border-amber-700 bg-gray-800 p-0 text-gray-300 font-jetbrains backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      <div className="p-6">
        <h2
          id="confirm-dialog-title"
          className="text-xl font-bold text-amber-700"
        >
          {title}
        </h2>

        <p
          id="confirm-dialog-message"
          className="mt-3 text-sm leading-relaxed text-gray-300"
        >
          {message}
        </p>

        <div className="mt-6 flex justify-end gap-3">
          {/* Cancel comes first so it gets the focus when the dialog opens (safe default) */}
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="cursor-pointer rounded-md border-2 border-gray-500/30 p-2 text-sm font-bold text-gray-300 transition-colors duration-300 hover:text-amber-500 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:text-gray-300"
          >
            <AnimatedBtn isActive={false} LPunctuation="{" RPunctuation="}">
              {cancelLabel}
            </AnimatedBtn>
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="cursor-pointer rounded-md bg-amber-800 p-2 text-sm font-bold text-gray-800 transition-colors duration-300 hover:text-amber-500 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:text-gray-800"
          >
            <AnimatedBtn isActive={false} LPunctuation="{" RPunctuation="}">
              {isLoading ? loadingLabel : confirmLabel}
            </AnimatedBtn>
          </button>
        </div>
      </div>
    </dialog>
  );
}