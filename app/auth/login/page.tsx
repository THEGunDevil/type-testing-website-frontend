"use client";

import { useState, SubmitEvent, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LockKeyhole, Mail } from "lucide-react";
import { LogInResponse } from "@/models/user";
import { API_URL } from "@/lib/config";
import { AuthError, AuthShell, AuthSubmit } from "@/components/AuthShell";
import { AuthField } from "@/components/AuthField";
import { useAuthStore } from "@/store/authStore";
import { Turnstile, TurnstileInstance } from "@marsidev/react-turnstile";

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

  if (!response.ok) {
    throw new Error(
      response.status >= 500
        ? "Something went wrong on our side. Please try again."
        : "Invalid email or password.",
    );
  }

  return response.json();
}

export default function LoginPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const setUser = useAuthStore((state) => state.setUser);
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
  function handleLogin(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
  
    const emailValid = /^\S+@\S+\.\S+$/.test(email.trim());
    const passwordValid = password.length >= 8 && password.length <= 72;
  
    if (!emailValid || !passwordValid || !turnstileToken) {
      return;
    }
  
    loginMutation.mutate({
      email: email.trim(),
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
            href="/auth/signin"
            className="font-semibold text-amber-500 hover:text-amber-400"
          >
            Create one
          </Link>
        </>
      }
    >
      <form onSubmit={handleLogin} className="space-y-5 ">
        <AuthField
          label="Email address"
          icon={Mail}
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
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
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <div>
          <Turnstile
            ref={turnstileRef}
            siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
            onSuccess={setTurnstileToken}
            onExpire={() => setTurnstileToken("")}
            onError={() => setTurnstileToken("")}
            options={{ theme: "dark", size: "flexible" }}
          />
          {errors.captcha && (
            <p role="alert" className="mt-1.5 text-xs text-red-400">
              {errors.captcha}
            </p>
          )}
        </div>
        <AuthError message={loginMutation.error?.message} />

        <AuthSubmit
          pending={loginMutation.isPending}
          label="Log in"
          pendingLabel="Logging in…"
        />
      </form>
    </AuthShell>
  );
}
