import Link from "next/link";
import { Ban } from "lucide-react";

export const metadata = {
  title: "Account banned",
  robots: { index: false },
};

export default function BannedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-800 px-5 pt-14 font-jetbrains text-gray-300">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-xl border border-gray-700 bg-gray-900 text-red-500">
          <Ban size={32} />
        </div>

        <h1 className="text-2xl font-bold text-gray-200">
          Your account has been banned
        </h1>

        <p className="mt-2 leading-6 text-gray-400">
          You can no longer use TypeRush with this account. If you think this
          is a mistake, please contact support.
        </p>

        <div className="mt-6">
          <Link
            href="/about"
            className="inline-flex items-center justify-center rounded-md border border-gray-600 px-6 py-3 font-bold text-gray-300 transition-colors hover:border-amber-700 hover:text-amber-500"
          >
            Learn more
          </Link>
        </div>
      </div>
    </main>
  );
}