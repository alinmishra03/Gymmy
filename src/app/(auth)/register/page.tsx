import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create a Gymmy account.",
  robots: { index: false },
};

export default function Page() {
  return (
    <AuthShell
      title="Create account"
      description="Set up your account to start a free trial and save your programs."
      image={{ src: "/images/prog-mobility.jpg", alt: "Athlete holding a kneeling rotation stretch on a mat in a sunlit studio", position: "object-center" }}
      footer={
        <p>
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-bone underline decoration-ember underline-offset-4">
            Login
          </Link>
        </p>
      }
    >
      <Suspense fallback={<div className="h-72 animate-pulse border hairline bg-coal" aria-hidden />}>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
