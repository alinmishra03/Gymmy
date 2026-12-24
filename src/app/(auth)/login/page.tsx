import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Login",
  description: "Log in to your Gymmy account.",
  robots: { index: false },
};

export default function Page() {
  return (
    <AuthShell
      title="Login"
      description="Welcome back. Sign in to pick up where you left off."
      footer={
        <p>
          New to Gymmy?{" "}
          <Link href="/register" className="font-medium text-bone underline decoration-ember underline-offset-4">
            Create an account
          </Link>
        </p>
      }
    >
      <Suspense fallback={<div className="h-72 animate-pulse border hairline bg-coal" aria-hidden />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
