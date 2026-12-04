"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { API_URL } from "@/lib/config";
import { AuthError, AuthShell, AuthSubmit } from "@/components/AuthShell";
import { AuthCodeInput } from "@/components/AuthCodeInput";

const CODE_LENGTH = 6;
const RESEND_SECONDS = 30;

async function postJson(path: string, body: unknown, fallbackError: string) {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Can't reach the server. Check your connection and try again.");
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || fallbackError);
  }
  return data;
}

function VerifyForm() {
  const router = useRouter();
  const email = useSearchParams().get("email")?.trim() ?? "";

  const [code, setCode] = useState("");
  const [submitted, setSubmitted] = useState(false);
  // A code was just sent when the person arrived, so start on cooldown.
  const [cooldown, setCooldown] = useState(RESEND_SECONDS);

  const verifyMutation = useMutation({
    mutationFn: (payload: { email: string; code: string }) =>
      postJson("/auth/verify-email", payload, "Verification failed. Please try again."),
    onSuccess: () => router.replace("/auth/login"),
    onError: () => setCode(""),
  });

  const resendMutation = useMutation({
    mutationFn: (payload: { email: string }) =>
      postJson("/auth/resend-code", payload, "Couldn't send a new code. Please try again."),
    onSuccess: () => {
      setCode("");
      setCooldown(RESEND_SECONDS);
    },
  });

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const codeError =
    submitted && code.length !== CODE_LENGTH
      ? `Enter the ${CODE_LENGTH}-digit code.`
      : undefined;

  function handleVerify(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
    verifyMutation.reset();
    resendMutation.reset();

    if (code.length !== CODE_LENGTH) return;
    verifyMutation.mutate({ email, code });
  }

  function handleResend() {
    verifyMutation.reset();
    resendMutation.reset();
    setSubmitted(false);
    resendMutation.mutate({ email });
  }

  if (!email) {
    return (
      <AuthShell
        title="Verify your email"
        subtitle="We couldn't tell which email address to verify."
        footer={
          <Link
            href="/auth/register"
            className="font-semibold text-amber-500 hover:text-amber-400"
          >
            Back to sign up
          </Link>
        }
      >
        <AuthError message="Open this page from the sign-up flow, or create an account first." />
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Check your email"
      subtitle={`We sent a ${CODE_LENGTH}-digit code to ${email}. It can take a minute to arrive.`}
      footer={
        <>
          Wrong email?{" "}
          <Link
            href="/auth/register"
            className="font-semibold text-amber-500 hover:text-amber-400"
          >
            Start over
          </Link>
        </>
      }
    >
      <form onSubmit={handleVerify} noValidate className="space-y-5">
        <AuthCodeInput
          label="Verification code"
          length={CODE_LENGTH}
          value={code}
          onChange={setCode}
          error={codeError}
          hint="Check your spam folder if you don't see it."
          disabled={verifyMutation.isPending}
          autoFocus
        />

        <AuthError
          message={verifyMutation.error?.message ?? resendMutation.error?.message}
        />

        {resendMutation.isSuccess && (
          <p role="status" className="text-sm text-amber-500">
            New code sent. Check your inbox.
          </p>
        )}

        <AuthSubmit
          pending={verifyMutation.isPending}
          label="Verify email"
          pendingLabel="Verifying…"
        />

        <p className="text-center text-sm text-gray-400">
          Didn&apos;t get a code?{" "}
          <button
            type="button"
            onClick={handleResend}
            disabled={cooldown > 0 || resendMutation.isPending}
            className="cursor-pointer font-semibold text-amber-500 hover:text-amber-400 focus-visible:outline-2 focus-visible:outline-amber-500 disabled:cursor-not-allowed disabled:text-gray-500 disabled:hover:text-gray-500"
          >
            {resendMutation.isPending
              ? "Sending…"
              : cooldown > 0
                ? `Resend in ${cooldown}s`
                : "Resend code"}
          </button>
        </p>
      </form>
    </AuthShell>
  );
}

// useSearchParams needs a Suspense boundary in the Next.js app router.
export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyForm />
    </Suspense>
  );
}
