"use client";

import { forwardRef, useEffect, useRef, useState } from "react";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";

type AuthTurnstileProps = {
  onToken: (token: string) => void;
  error?: string;
};

// The "flexible" widget is always 65px tall and never narrower than 300px.
const WIDGET_WIDTH = 300;
const WIDGET_HEIGHT = 65;

export const AuthTurnstile = forwardRef<TurnstileInstance, AuthTurnstileProps>(
  function AuthTurnstile({ onToken, error }, ref) {
    const frameRef = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState(1);

    useEffect(() => {
      const el = frameRef.current;
      if (!el) return;

      // +2 because the widget is nudged 1px past each edge to hide its border
      const update = () =>
        setScale(Math.min(1, (el.clientWidth + 2) / WIDGET_WIDTH));
      update();

      const observer = new ResizeObserver(update);
      observer.observe(el);
      return () => observer.disconnect();
    }, []);

    const scaled = scale < 1;

    return (
      <div>
        <div
          ref={frameRef}
          // Fixed height, so the form doesn't jump while the widget loads
          style={{ height: Math.round(WIDGET_HEIGHT * scale) }}
          className="relative w-full min-w-0 overflow-hidden border border-white bg-[#232323]"
        >
          {/* Absolutely positioned so the widget can never widen the card */}
          <div
            style={{
              width: scaled ? WIDGET_WIDTH : "calc(100% + 2px)",
              transform: scaled ? `scale(${scale})` : undefined,
              transformOrigin: "top left",
            }}
            className="absolute -left-px -top-px"
          >
            <Turnstile
              ref={ref}
              siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
              onSuccess={onToken}
              onExpire={() => onToken("")}
              onError={() => onToken("")}
              options={{ theme: "dark", size: "flexible" }}
            />
          </div>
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