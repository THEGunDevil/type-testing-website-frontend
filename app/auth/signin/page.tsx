"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { UserRound, Mail, LockKeyhole } from "lucide-react";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { API_URL } from "@/lib/config";
import { AuthError, AuthShell, AuthSubmit } from "@/components/AuthShell";
import { AuthField } from "@/components/AuthField";

type RegisterPayload = {
  user_name: string;
  email: string;
  password: string;
  turnstile_token: string;
};

type FieldErrors = Partial<
  Record<
    "userName" | "email" | "password" | "confirmPassword" | "captcha",
    string
  >
>;

async function registerRequest(payload: RegisterPayload) {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("Can't reach the server. Check your connection and try again.");
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Registration failed. Please try again.");
  }

  return data;
}

export default function RegisterPage() {
  const router = useRouter();

  const [userName, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileRef = useRef<TurnstileInstance>(null);

  const registerMutation = useMutation({
    mutationFn: registerRequest,
    onSuccess: () => router.replace("/auth/login"),
    // Turnstile tokens are single-use, so get a fresh one after a failed attempt.
    onError: () => {
      turnstileRef.current?.reset();
      setTurnstileToken("");
    },
  });

  // Field errors appear after the first submit; the confirm check is live.
  const errors: FieldErrors = {};
  if (submitted) {
    const name = userName.trim();
    if (name.length < 6 || name.length > 8) {
      errors.userName = "Username must be 6–8 characters.";
    }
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
  if (confirmPassword && password !== confirmPassword) {
    errors.confirmPassword = "Passwords do not match.";
  } else if (submitted && !confirmPassword) {
    errors.confirmPassword = "Confirm your password.";
  }

  function handleRegister(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
    registerMutation.reset();

    const name = userName.trim();
    const mail = email.trim();
    const valid =
      name.length >= 6 &&
      name.length <= 8 &&
      /^\S+@\S+\.\S+$/.test(mail) &&
      password.length >= 8 &&
      password.length <= 72 &&
      password === confirmPassword &&
      !!turnstileToken;

    if (!valid) return;

    registerMutation.mutate({
      user_name: name,
      email: mail,
      password,
      turnstile_token: turnstileToken,
    });
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Track your speed and accuracy from your first session."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/auth/login"
            className="font-semibold text-amber-500 hover:text-amber-400"
          >
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleRegister} noValidate className="space-y-5">
        <AuthField
          label="Username"
          icon={UserRound}
          type="text"
          required
          minLength={6}
          maxLength={8}
          autoComplete="username"
          placeholder="Choose a username"
          hint="6–8 characters"
          error={errors.userName}
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
        />

        <AuthField
          label="Email address"
          icon={Mail}
          type="email"
          required
          maxLength={254}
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
          minLength={8}
          maxLength={72}
          autoComplete="new-password"
          placeholder="Create a password"
          hint="At least 8 characters"
          error={errors.password}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <AuthField
          label="Confirm password"
          icon={LockKeyhole}
          type="password"
          required
          minLength={8}
          maxLength={72}
          autoComplete="new-password"
          placeholder="Re-enter your password"
          error={errors.confirmPassword}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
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

        <AuthError message={registerMutation.error?.message} />

        <AuthSubmit
          pending={registerMutation.isPending}
          label="Create account"
          pendingLabel="Creating account…"
        />
      </form>
    </AuthShell>
  );
}