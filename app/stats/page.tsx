"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useMemo } from "react";

/* ---------------- Types & config ---------------- */

// Mirrors the Go `Stat` struct (same snake_case names as the JSON)
type Stat = {
  title: string;
  wpm: number;
  raw_wpm: number;
  accuracy: number;
  duration_s: number;
  correct_words: number;
  correct_characters: number;
  incorrect_characters: number;
  created_at: string; // ISO date string
};

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
const STATS_URL = `${API_URL}/stats`;

// Share this key anywhere you want to refresh the results, e.g. after a test:
// queryClient.invalidateQueries({ queryKey: STATS_QUERY_KEY })
const STATS_QUERY_KEY = ["stats"];

const NO_STATS: Stat[] = []; // stable empty array (keeps useMemo from re-running)

/* ---------------- Data fetching ---------------- */

// An Error that also remembers the HTTP status code
class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

// Your access token lives in an httpOnly cookie and expires after 15 minutes.
// If a request gets 401, ask /auth/refresh for a new one and try once more.
async function fetchWithRefresh(url: string, signal: AbortSignal) {
  const options: RequestInit = { signal, credentials: "include" };

  let res = await fetch(url, options);

  if (res.status === 401) {
    const refresh = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      ...options,
    });
    if (refresh.ok) res = await fetch(url, options); // retry with the new cookie
  }

  return res;
}

async function fetchStats(signal: AbortSignal): Promise<Stat[]> {
  const res = await fetchWithRefresh(STATS_URL, signal);

  if (res.status === 401) {
    throw new ApiError("You need to log in to see your results.", 401);
  }
  if (!res.ok) throw new ApiError(`Request failed (${res.status})`, res.status);

  const json = await res.json();
  // The API answers with { stats: [...] }
  return json.stats ?? [];
}

/* ---------------- Small helpers ---------------- */

// 30 -> "30s", 90 -> "1m 30s"
function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return rest === 0 ? `${minutes}m` : `${minutes}m ${rest}s`;
}

const formatDecimal = (n: number) => n.toFixed(1);

// "2026-11-25T21:00:29+06:00" -> "25 Nov 2026, 9:00 PM"
const formatDate = (iso: string) =>
  new Date(iso).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

const headerCell = "px-4 py-3 font-bold whitespace-nowrap";
const numberCell = "px-4 py-3 text-right tabular-nums whitespace-nowrap";

/* ---------------- Page ---------------- */

export default function ResultsPage() {
  const { data, isPending, isError, error, isFetching, refetch } = useQuery({
    queryKey: STATS_QUERY_KEY,
    queryFn: ({ signal }) => fetchStats(signal),
    staleTime: 60 * 1000, // treat data as fresh for 1 minute (no refetch on revisit)
    gcTime: 10 * 60 * 1000, // keep it cached 10 minutes after leaving the page
    // Retry once, but never for 401 (retrying can't fix being logged out)
    retry: (failureCount, err) =>
      !(err instanceof ApiError && err.status === 401) && failureCount < 1,
  });

  const stats = data ?? NO_STATS;

  // Numbers for the summary boxes
  const summary = useMemo(() => {
    if (stats.length === 0) return null;

    const total = stats.length;
    const sum = (pick: (s: Stat) => number) =>
      stats.reduce((acc, s) => acc + pick(s), 0);

    return {
      total,
      bestWpm: Math.max(...stats.map((s) => s.wpm)),
      avgWpm: sum((s) => s.wpm) / total,
      avgAccuracy: sum((s) => s.accuracy) / total,
    };
  }, [stats]);

  return (
    <main className="min-h-screen w-full bg-gray-800 px-4 sm:px-6 md:px-12 lg:px-24 xl:px-72">
      <section className="flex min-h-screen w-full flex-col items-center pb-10 pt-16 font-jetbrains sm:pt-14">
        {/* Heading */}
        <h1 className="mt-8 w-full text-center text-2xl leading-tight text-amber-700 sm:text-4xl md:text-5xl">
          Your Results
        </h1>

        <Link
          href="/"
          className="mt-6 rounded-md bg-amber-800 p-2 text-sm font-bold text-gray-800 transition-colors duration-300 hover:text-amber-500"
        >
          {"{ Start Typing }"}
        </Link>

        <div className="mt-10 w-full max-w-5xl sm:mt-14">
          {/* Loading (only the very first time; cached data shows instantly) */}
          {isPending && (
            <p className="rounded-md border-2 border-gray-500/30 p-6 text-center text-sm text-gray-400">
              Loading your results...
            </p>
          )}

          {/* Error */}
          {isError && (
            <div className="rounded-md border-2 border-red-400/40 p-6 text-center text-sm">
              <p className="text-red-400">
                Could not load results: {error.message}
              </p>
              <button
                onClick={() => refetch()}
                className="mt-4 rounded-md bg-amber-800 p-2 font-bold text-gray-800 transition-colors duration-300 hover:text-amber-500"
              >
                Try again
              </button>
            </div>
          )}

          {/* Empty */}
          {!isPending && !isError && stats.length === 0 && (
            <p className="rounded-md border-2 border-gray-500/30 p-6 text-center text-sm text-gray-400">
              No results yet. Finish a test and it will show up here.
            </p>
          )}

          {/* Summary + table */}
          {summary && (
            <>
              {/* Small hint while fresh data loads behind cached data */}
              <p
                className={`mb-2 text-right text-xs text-gray-400 transition-opacity ${
                  isFetching ? "opacity-100" : "opacity-0"
                }`}
              >
                Updating...
              </p>

              {/* Summary boxes */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: "Tests", value: String(summary.total) },
                  { label: "Best WPM", value: formatDecimal(summary.bestWpm) },
                  { label: "Avg WPM", value: formatDecimal(summary.avgWpm) },
                  {
                    label: "Avg accuracy",
                    value: `${formatDecimal(summary.avgAccuracy)}%`,
                  },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="rounded-md border-2 border-gray-500/30 p-4"
                  >
                    <p className="text-xs text-gray-400">{item.label}</p>
                    <p className="mt-1 text-2xl font-bold tabular-nums text-amber-500">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Table */}
              <div className="mt-8 w-full overflow-x-auto rounded-md border-2 border-gray-500/30">
                <table className="w-full min-w-200 text-left text-sm text-gray-300">
                  <caption className="sr-only">Your typing results</caption>

                  <thead className="border-b-2 border-gray-500/30 text-xs text-amber-700">
                    <tr>
                      <th scope="col" className={headerCell}>
                        Title
                      </th>
                      <th scope="col" className={headerCell}>
                        Date
                      </th>
                      <th scope="col" className={`${headerCell} text-right`}>
                        WPM
                      </th>
                      <th scope="col" className={`${headerCell} text-right`}>
                        Raw WPM
                      </th>
                      <th scope="col" className={`${headerCell} text-right`}>
                        Accuracy
                      </th>
                      <th scope="col" className={`${headerCell} text-right`}>
                        Time
                      </th>
                      <th scope="col" className={`${headerCell} text-right`}>
                        Words
                      </th>
                      <th scope="col" className={`${headerCell} text-right`}>
                        Correct
                      </th>
                      <th scope="col" className={`${headerCell} text-right`}>
                        Incorrect
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {stats.map((stat, i) => (
                      <tr
                        key={i}
                        className="border-b border-gray-500/20 transition-colors duration-300 last:border-b-0 hover:bg-gray-700/60"
                      >
                        <td
                          className="max-w-[16rem] truncate px-4 py-3"
                          title={stat.title}
                        >
                          {stat.title}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          {formatDate(stat.created_at)}
                        </td>
                        <td className={`${numberCell} font-bold text-amber-500`}>
                          {formatDecimal(stat.wpm)}
                        </td>
                        <td className={numberCell}>
                          {formatDecimal(stat.raw_wpm)}
                        </td>
                        <td className={numberCell}>
                          {formatDecimal(stat.accuracy)}%
                        </td>
                        <td className={numberCell}>
                          {formatDuration(stat.duration_s)}
                        </td>
                        <td className={numberCell}>{stat.correct_words}</td>
                        <td className={numberCell}>
                          {stat.correct_characters}
                        </td>
                        <td className={`${numberCell} text-red-400`}>
                          {stat.incorrect_characters}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
