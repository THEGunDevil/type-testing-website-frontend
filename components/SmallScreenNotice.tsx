"use client";

import { useSyncExternalStore } from "react";
import { Laptop } from "lucide-react";
import AnimatedBtn from "./ButtonStyleAnimation";

const STORAGE_KEY = "small-screen-notice-dismissed";

/* ---------------- "Already dismissed" (lasts for this browser tab) ---------------- */

const listeners = new Set<() => void>();
let dismissedInMemory = false; // fallback when sessionStorage is blocked

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
}

function readDismissed(): boolean {
  if (dismissedInMemory) return true;
  try {
    return sessionStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function dismiss() {
  dismissedInMemory = true;
  try {
    sessionStorage.setItem(STORAGE_KEY, "1");
  } catch {
    // ignore: the in-memory flag still hides it until the page reloads
  }
  listeners.forEach((listener) => listener());
}

// On the server we report "dismissed", so the banner is never in the server
// HTML. It appears after hydration, and being position: fixed it can't push
// any content around (no layout shift).
const getServerSnapshot = () => true;

/* ---------------- Component ---------------- */

/**
 * A small, non-blocking banner for phones. It replaces the old full-screen
 * modal: Google penalises mobile pages that open a pop-up over the content as
 * soon as you land on them, and a modal also blocks the page behind it.
 *
 * `md:hidden` does the screen-size check in CSS, so no JavaScript media query
 * is needed.
 */
export default function SmallScreenNotice() {
  const dismissed = useSyncExternalStore(
    subscribe,
    readDismissed,
    getServerSnapshot,
  );

  if (dismissed) return null;

  return (
    <div
      role="region"
      aria-label="Screen size notice"
      className="fixed inset-x-3 bottom-3 z-40 rounded-md border-2 border-amber-700 bg-gray-900 p-4 font-jetbrains text-gray-300 shadow-2xl shadow-black/40 md:hidden"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-amber-700/15 text-amber-600">
          <Laptop size={20} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-bold text-amber-700">
            Better on a bigger screen
          </p>
          <p className="mt-1 text-xs leading-relaxed text-gray-400">
            TypeRush is made for a physical keyboard. For accurate results, open
            it on a desktop or laptop.
          </p>
        </div>
      </div>

      <div className="mt-3 flex justify-end">
        <button
          type="button"
          onClick={dismiss}
          className="cursor-pointer rounded-md bg-amber-800 p-2 text-sm font-bold text-gray-800 transition-colors duration-300 hover:text-amber-500"
        >
          <AnimatedBtn isActive={false} LPunctuation="{" RPunctuation="}">
            Got it
          </AnimatedBtn>
        </button>
      </div>
    </div>
  );
}