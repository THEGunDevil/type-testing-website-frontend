"use client";

import { useState, SubmitEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LockKeyhole, Mail } from "lucide-react";
import { LogInResponse } from "@/models/user";
import { API_URL } from "@/lib/config";
import { AuthError, AuthShell, AuthSubmit } from "@/components/AuthShell";
import { AuthField } from "@/components/AuthField";
import { useAuthStore } from "@/store/authStore";

type LoginPayload = { email: string; password: string };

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
  const loginMutation = useMutation({
    mutationFn: loginRequest,
    onSuccess: (data) => {
      queryClient.setQueryData(["user"], data.user);
      setUser(data.user);
      router.replace("/");
      router.refresh();
    },
  });

  function handleLogin(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    loginMutation.mutate({ email: email.trim(), password });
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
