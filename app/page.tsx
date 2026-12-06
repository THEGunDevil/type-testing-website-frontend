// app/page.tsx
import type { Metadata } from "next";
import { API_URL } from "@/lib/config";
import TypingTest, { type InitialPassage } from "@/components/TypingTest";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const FAQ = [
  {
    q: "What is WPM?",
    a: "WPM means words per minute. It measures how fast you type, where one word is counted as five characters, including spaces.",
  },
  {
    q: "How is typing accuracy calculated?",
    a: "Accuracy is the share of characters you typed correctly out of everything you typed. Fewer mistakes means a higher percentage.",
  },
  {
    q: "What is a good typing speed?",
    a: "Most people type around 40 WPM. Anything above 60 WPM with high accuracy is considered fast, and professionals often reach 80 WPM or more.",
  },
  {
    q: "Can I practise typing in Bangla?",
    a: "Yes. TypeRush supports both English and Bangla typing tests. Switch the language at the top right of the test.",
  },
  {
    q: "What is the difference between Challenge and Practice?",
    a: "Challenge is a timed test of 30 or 60 seconds that ends with your result. Practice has no timer, so you can keep typing and end the session whenever you like.",
  },
  {
    q: "How can I type faster?",
    a: "Focus on accuracy first, keep your eyes on the text instead of the keyboard, and practise in short daily sessions. Speed follows accuracy.",
  },
];

async function getInitialPassage(
  language: "en" | "bn",
): Promise<InitialPassage | null> {
  try {
    const res = await fetch(
      `${API_URL}/passage?language=${encodeURIComponent(language)}`,
      { next: { revalidate: 300 } },
    );
    if (!res.ok) return null;

    const data = await res.json();
    if (!data?.passage?.content) return null;

    return {
      data: data.passage.content as string,
      passageId: (data.passage.id ?? null) as string | null,
    };
  } catch {
    return null;
  }
}

export default async function HomePage() {
  const initialPassage = await getInitialPassage("en");

  return (
    <main className="min-h-screen w-full bg-gray-800 px-4 sm:px-6 md:px-12 lg:px-24 xl:px-72">
      <TypingTest initialPassage={initialPassage} />

      <section
        aria-labelledby="about-heading"
        className="mx-auto w-full max-w-3xl border-t border-gray-500/20 pb-20 pt-12 font-jetbrains text-gray-300"
      >
        <h2
          id="about-heading"
          className="text-xl font-bold text-amber-600 sm:text-2xl"
        >
          Free online typing speed test
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-gray-400">
          TypeRush is a free online typing test. Choose a 30 or 60 second
          challenge, type in English or Bangla, and get your words per minute
          (WPM), accuracy and error count the moment you finish. Create an
          account to save your results and watch your speed improve over time.
        </p>

        <h2 className="mt-12 text-xl font-bold text-gray-100 sm:text-2xl">
          Typing test questions
        </h2>
        <dl className="mt-6 space-y-6">
          {FAQ.map((item) => (
            <div key={item.q}>
              <dt className="text-sm font-semibold text-gray-200">{item.q}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-gray-400">
                {item.a}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </main>
  );
}