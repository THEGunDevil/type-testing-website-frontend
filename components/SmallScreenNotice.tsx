"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Laptop } from "lucide-react";
import AnimatedBtn from "./ButtonStyleAnimation";

// Anything narrower than 768px (Tailwind's `md`) counts as a small screen.
// Change this number if you want a different cut-off.
const SMALL_SCREEN_QUERY = "(max-width: 767px)";
const STORAGE_KEY = "small-screen-notice-dismissed";

/* ---------------- Screen size (re-checks on resize/rotate) ---------------- */

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(SMALL_SCREEN_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

const getSnapshot = () => window.matchMedia(SMALL_SCREEN_QUERY).matches;
const getServerSnapshot = () => false; // the server can't know the screen size

/* ---------------- "Already dismissed" (lasts for this browser tab) ---------------- */

function wasDismissed(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return sessionStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false; // storage blocked: just show the notice again
  }
}

function rememberDismissed() {
  try {
    sessionStorage.setItem(STORAGE_KEY, "1");
  } catch {
    // ignore: the notice may simply show again next visit
  }
}

/* ---------------- Component ---------------- */

export default function SmallScreenNotice() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isSmallScreen = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  const [dismissed, setDismissed] = useState(wasDismissed);

  const shouldShow = isSmallScreen && !dismissed;

  // Open/close the native <dialog> to match `shouldShow`
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (shouldShow && !dialog.open) dialog.showModal();
    if (!shouldShow && dialog.open) dialog.close();
  }, [shouldShow]);

  const handleDismiss = () => {
    setDismissed(true);
    rememberDismissed();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="small-screen-title"
      aria-describedby="small-screen-message"
      // Closed with Esc: count it as dismissed. If it closed because the screen
      // grew wide again, `isSmallScreen` is false here, so we don't remember it.
      onClose={() => {
        if (isSmallScreen) handleDismiss();
      }}
      // Tap on the dark backdrop closes it (the backdrop counts as the dialog itself)
      onClick={(e) => {
        if (e.target === e.currentTarget) handleDismiss();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-md border-2 border-amber-700 bg-gray-800 p-0 font-jetbrains text-gray-300 backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      <div className="p-6">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-amber-700/15 text-amber-600">
            <Laptop size={22} aria-hidden="true" />
          </span>
          <h2
            id="small-screen-title"
            className="text-lg font-bold leading-tight text-amber-700"
          >
            Better on a bigger screen
          </h2>
        </div>

        <p
          id="small-screen-message"
          className="mt-4 text-sm leading-relaxed text-gray-300"
        >
          TypeType is made for a physical keyboard. For accurate results and the
          best experience, open it on a desktop or laptop.
        </p>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={handleDismiss}
            className="cursor-pointer rounded-md bg-amber-800 p-2 text-sm font-bold text-gray-800 transition-colors duration-300 hover:text-amber-500"
          >
            <AnimatedBtn isActive={false} LPunctuation="{" RPunctuation="}">
              Continue anyway
            </AnimatedBtn>
          </button>
        </div>
      </div>
    </dialog>
  );
}
