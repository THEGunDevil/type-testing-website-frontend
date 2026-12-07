"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LockKeyhole, Mail } from "lucide-react";
import type { TurnstileInstance } from "@marsidev/react-turnstile";
import { LogInResponse } from "@/models/user";
import { API_URL } from "@/lib/config";
import { AuthError, AuthShell, AuthSubmit } from "@/components/AuthShell";
import { AuthField } from "@/components/AuthField";
import { AuthTurnstile } from "@/components/AuthTurnstile";
import { useAuthStore } from "@/store/authStore";

type LoginPayload = {
  email: string;
  password: string;
  turnstile_token: string;
};

type FieldErrors = Partial<Record<"email" | "password" | "captcha", string>>;

async function loginRequest(payload: LoginPayload): Promise<LogInResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(
      "Can't reach the server. Check your connection and try again.",
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status >= 500) {
      throw new Error("Something went wrong on our side. Please try again.");
    }
    if (response.status === 401) {
      throw new Error("Invalid email or password.");
    }
    // 400 (e.g. failed Turnstile), 403, 429...: show what the server said
    throw new Error(data.error || "Login failed. Please try again.");
  }

  return data as LogInResponse;
}

export default function LoginPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const setUser = useAuthStore((state) => state.setUser);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileRef = useRef<TurnstileInstance>(null);

  const loginMutation = useMutation({
    mutationFn: loginRequest,
    onSuccess: (data) => {
      queryClient.setQueryData(["user"], data.user);
      setUser(data.user);
      router.replace("/");
      router.refresh();
    },
    // Turnstile tokens are single-use, so get a fresh one after a failed attempt.
    onError: () => {
      turnstileRef.current?.reset();
      setTurnstileToken("");
    },
  });

  const errors: FieldErrors = {};
  if (submitted) {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      errors.email = "Enter a valid email address.";
    }
    if (password.length < 8 || password.length > 72) {
      errors.password = "Password must be 8–72 characters.";
    }
    if (!turnstileToken) {
      errors.captcha = "Complete the verification to continue.";
    }
  }

  function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
    loginMutation.reset();

    const mail = email.trim();
    const valid =
      /^\S+@\S+\.\S+$/.test(mail) &&
      password.length >= 8 &&
      password.length <= 72 &&
      !!turnstileToken;

    if (!valid) return;

    loginMutation.mutate({
      email: mail,
      password,
      turnstile_token: turnstileToken,
    });
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to continue your typing practice."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link
            href="/auth/register"
            className="font-semibold text-amber-500 hover:text-amber-400"
          >
            Create one
          </Link>
        </>
      }
    >
      <form onSubmit={handleLogin} noValidate className="space-y-5">
        <AuthField
          label="Email address"
          icon={Mail}
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <AuthField
          label="Password"
          icon={LockKeyhole}
          type="password"
          required
          autoComplete="current-password"
          placeholder="Enter your password"
          error={errors.password}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <AuthTurnstile
          ref={turnstileRef}
          onToken={setTurnstileToken}
          error={errors.captcha}
        />

        <AuthError message={loginMutation.error?.message} />

        <AuthSubmit
          type="submit"
          AddedClassName="bg-amber-600"
          pending={loginMutation.isPending}
          label="Log in"
          pendingLabel="Logging in…"
        />
      </form>
    </AuthShell>
  );
}