"use client";

import { forwardRef, useEffect, useRef, useState } from "react";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";

type AuthTurnstileProps = {
  onToken: (token: string) => void;
  error?: string;
};

// The "flexible" Turnstile widget never gets narrower than 300px. Inside the
// auth card on a small phone there is less room than that, which pushes the
// card past the screen edge. Below 300px we switch to the "compact" widget.
const MIN_FLEXIBLE_WIDTH = 300;

export const AuthTurnstile = forwardRef<TurnstileInstance, AuthTurnstileProps>(
  function AuthTurnstile({ onToken, error }, ref) {
    const wrapperRef = useRef<HTMLDivElement>(null);
    const [compact, setCompact] = useState(false);

    useEffect(() => {
      const el = wrapperRef.current;
      if (!el) return;

      const update = () => setCompact(el.clientWidth < MIN_FLEXIBLE_WIDTH);
      update();

      const observer = new ResizeObserver(update);
      observer.observe(el);
      return () => observer.disconnect();
    }, []);

    return (
      <div>
        <div ref={wrapperRef} className="w-full min-w-0">
          <Turnstile
            // A different size needs a fresh widget, so remount when it changes
            key={compact ? "compact" : "flexible"}
            ref={ref}
            siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
            onSuccess={onToken}
            onExpire={() => onToken("")}
            onError={() => onToken("")}
            options={{ theme: "dark", size: compact ? "compact" : "flexible" }}
          />
        </div>

        {error && (
          <p role="alert" className="mt-1.5 text-xs text-red-400">
            {error}
          </p>
        )}
      </div>
    );
  },
);