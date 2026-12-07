"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  UserRound,
  Mail,
  CalendarDays,
  Trophy,
  Target,
  Zap,
  Keyboard,
  ArrowRight,
  ShieldCheck,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import Loader from "@/components/Loader";
import { useQuery } from "@tanstack/react-query";
import { API_URL } from "@/lib/config";

type RecentTest = {
  wpm: number;
  accuracy: number;
  duration_seconds: number;
  created_at: string; // Go-র time.Time JSON-এ string হয়ে আসে
};

// Keys must match the json tags on models.ProfileResponse in Go.
type Profile = {
  user_name: string;
  email: string;
  role: "user" | "agent" | "sys_admin" | string;
  avatar_url?: string | null;
  test_completed: number;
  best_wpm: number;
  average_accuracy: number;
  recent_tests?: RecentTest[];
};

const primaryBtn =
  "group inline-flex items-center justify-center gap-2 rounded-md bg-amber-700 px-6 py-3 font-bold text-gray-900 transition-colors hover:bg-amber-600";
const secondaryBtn =
  "inline-flex items-center justify-center rounded-md border border-gray-600 px-6 py-3 font-bold text-gray-300 transition-colors hover:border-amber-700 hover:text-amber-500";

const roleLabels: Record<string, string> = {
  user: "User",
  agent: "Agent",
  sys_admin: "System Administrator",
};

function Notice({
  icon: Icon,
  title,
  text,
  children,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
  children: ReactNode;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-800 px-5 pt-14 font-jetbrains text-gray-300">
      <div className="text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-xl border border-gray-700 bg-gray-900 text-amber-700">
          <Icon size={32} />
        </div>
        <h1 className="text-2xl font-bold text-gray-200">{title}</h1>
        <p className="mt-2 text-gray-400">{text}</p>
        <div className="mt-6">{children}</div>
      </div>
    </main>
  );
}

// Resolves to null when the user is logged out, throws on real failures.
const fetchProfile = async (): Promise<Profile | null> => {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/profile`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    });
  } catch {
    throw new Error(
      "Can't reach the server. Check your connection and try again.",
    );
  }

  if (response.status === 401) return null;
  if (!response.ok) throw new Error("Failed to fetch profile");

  const json = await response.json();
  // Backend responds with { message, profile: {...} }
  return json.profile ?? null;
};

export default function ProfilePage() {
  const {
    data: profile,
    isPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["profile"],
    queryFn: fetchProfile,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  if (isPending) {
    return <Loader />;
  }

  // A failed request is not the same as being logged out
  if (isError) {
    return (
      <Notice
        icon={TriangleAlert}
        title="Couldn't load your profile"
        text="Something went wrong while contacting the server."
      >
        <button onClick={() => refetch()} className={primaryBtn}>
          Try again
        </button>
      </Notice>
    );
  }

  if (!profile) {
    return (
      <Notice
        icon={UserRound}
        title="You are not logged in"
        text="Log in to view your TypeRush profile."
      >
        <Link href="/auth/login" className={primaryBtn}>
          Log In
          <ArrowRight
            size={18}
            className="transition-transform duration-300 group-hover:translate-x-1"
          />
        </Link>
      </Notice>
    );
  }

  const hasTests = profile.test_completed > 0;
  const recentTests = profile.recent_tests ?? [];

  const stats: {
    title: string;
    value: string;
    description: string;
    icon: LucideIcon;
  }[] = [
    {
      title: "Tests Completed",
      value: String(profile.test_completed ?? 0),
      description: "Your total typing tests",
      icon: Keyboard,
    },
    {
      title: "Best WPM",
      value: hasTests ? String(Math.round(profile.best_wpm)) : "—",
      description: "Your highest speed",
      icon: Zap,
    },
    {
      title: "Average Accuracy",
      value: hasTests ? `${profile.average_accuracy.toFixed(1)}%` : "—",
      description: "Your typing accuracy",
      icon: Target,
    },
  ];

  return (
    <main className="min-h-screen bg-gray-800 px-5 pt-14 font-jetbrains text-gray-300">
      <section className="mx-auto flex max-w-5xl flex-col items-center py-20">
        {/* Hero */}
        <div className="text-center">
          <div className="mb-6 flex justify-center">
            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-xl border border-gray-700 bg-gray-900 text-3xl font-bold text-amber-700">
              {profile.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.avatar_url}
                  alt={`${profile.user_name}'s avatar`}
                  className="h-full w-full object-cover"
                />
              ) : (
                profile.user_name.slice(0, 2).toUpperCase()
              )}
            </div>
          </div>

          <p className="text-sm font-bold uppercase tracking-[0.25em] text-amber-700">
            Your profile
          </p>

          <h1 className="mt-4 text-4xl font-bold text-gray-200 md:text-6xl">
            {profile.user_name}
          </h1>

          <p className="mt-6 flex items-center justify-center gap-2 break-all text-base text-gray-400 md:text-lg">
            <Mail size={18} className="shrink-0 text-amber-700" />
            {profile.email}
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/" className={primaryBtn}>
              Start Typing
              <ArrowRight
                size={18}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
            <Link href="/auth/profile-image" className={secondaryBtn}>
              Edit Profile
            </Link>
          </div>
        </div>

        {/* Statistics */}
        <section className="mt-24 w-full">
          <div className="text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-amber-700">
              Your performance
            </p>

            <h2 className="mt-3 text-3xl font-bold text-gray-200">
              Typing statistics
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="border border-gray-700 bg-gray-900 p-6 transition-colors duration-300 hover:border-amber-700/50"
                >
                  <Icon size={24} className="text-amber-700" />

                  <p className="mt-5 text-3xl font-bold text-gray-200">
                    {stat.value}
                  </p>

                  <h3 className="mt-2 text-sm font-bold text-gray-300">
                    {stat.title}
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-gray-400">
                    {stat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Account + activity */}
        <section className="mt-24 w-full">
          <div className="grid gap-5 md:grid-cols-2">
            {/* Account */}
            <div className="border border-gray-700 bg-gray-900 p-6">
              <div className="flex items-center gap-3">
                <ShieldCheck className="text-amber-700" size={22} />
                <span className="font-bold text-gray-200">Account details</span>
              </div>

              <div className="mt-6 space-y-4 text-sm text-gray-400">
                <div className="flex justify-between border-b border-gray-800 pb-3">
                  <span>Username</span>
                  <span className="text-gray-300">{profile.user_name}</span>
                </div>

                <div className="flex justify-between border-b border-gray-800 pb-3">
                  <span>Email</span>
                  <span className="break-all text-right text-gray-300">
                    {profile.email}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span>Role</span>
                  <span className="text-gray-300">
                    {roleLabels[profile.role] ?? "User"}
                  </span>
                </div>
              </div>
            </div>

            {/* Recent activity */}
            <div className="border border-gray-700 bg-gray-900 p-6">
              <div className="flex items-center gap-3">
                <Trophy className="text-amber-700" size={22} />
                <span className="font-bold text-gray-200">Recent activity</span>
              </div>

              {recentTests.length > 0 ? (
                <ul className="mt-6 space-y-3">
                  {recentTests.map((t, i) => (
                    <li
                      key={`${t.created_at}-${i}`}
                      className="flex items-center justify-between border-b border-gray-800 pb-3 text-sm last:border-0"
                    >
                      <span className="text-gray-400">
                        {new Date(t.created_at).toLocaleDateString()}
                      </span>
                      <span className="font-bold text-gray-200">
                        {Math.round(t.wpm)} WPM
                      </span>
                      <span className="text-gray-400">
                        {t.accuracy.toFixed(1)}%
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex min-h-40 flex-col items-center justify-center text-center">
                  <CalendarDays size={28} className="text-gray-600" />

                  <h3 className="mt-4 font-bold text-gray-300">
                    No activity yet
                  </h3>

                  <p className="mt-1 max-w-xs text-sm leading-6 text-gray-400">
                    Complete your first typing test and your sessions will
                    appear here.
                  </p>

                  <Link
                    href="/"
                    className="group mt-4 inline-flex items-center gap-2 text-sm font-bold text-amber-700 transition-colors hover:text-amber-500"
                  >
                    Start typing
                    <ArrowRight
                      size={16}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>
      </section>
    </main>
  );
}