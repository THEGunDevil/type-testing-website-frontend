
import { Keyboard } from "lucide-react";

type LoaderProps = {
  message?: string;
  fullScreen?: boolean;
};

export default function Loader({
  message = "Getting things ready...",
  fullScreen = true,
}: LoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={message}
      className={`flex items-center justify-center bg-gray-800 text-white ${
        fullScreen ? "min-h-screen w-full" : "min-h-75 w-full"
      }`}
    >
      <div className="flex flex-col items-center px-6 text-center">
        {/* Animated logo */}
        <div className="relative mb-8 flex h-20 w-20 items-center justify-center">
          <div className="absolute inset-0 animate-ping rounded-3xl bg-indigo-500/10 [animation-duration:2.5s]" />

          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-indigo-400/20 bg-linear-to-br from-indigo-500/20 to-purple-500/10 shadow-[0_0_40px_rgba(99,102,241,0.15)]">
            <Keyboard
              size={32}
              strokeWidth={1.7}
              className="text-indigo-400"
            />
          </div>
        </div>

        {/* Brand */}
        <h1 className="text-3xl font-extrabold tracking-tight">
          Type<span className="text-indigo-400">Type</span>
          <span className="text-indigo-400">.</span>
        </h1>

        <p className="mt-3 text-sm text-zinc-500">{message}</p>

        {/* Typing animation */}
        <div className="mt-8 flex items-center gap-2">
          {[0, 1, 2, 3, 4].map((item) => (
            <span
              key={item}
              className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-400"
              style={{
                animationDelay: `${item * 120}ms`,
                animationDuration: "900ms",
              }}
            />
          ))}
        </div>

        <p className="mt-4 text-[10px] font-medium uppercase tracking-[0.3em] text-zinc-700">
          Loading your experience
        </p>
      </div>
    </div>
  );
}
