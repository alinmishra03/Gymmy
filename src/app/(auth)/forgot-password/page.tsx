import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = {
  title: "Forgot password",
  description: "Request a Gymmy password reset link.",
  robots: { index: false },
};

export default function Page() {
  return (
    <AuthShell
      title="Forgot password"
      description="Enter your email and we will send a link to reset your password."
      image={{ src: "/images/hero-gym.jpg", alt: "Athlete selecting dumbbells from a rack in a dark concrete gym", position: "object-[70%_center]" }}
      footer={
        <p>
          Remembered it?{" "}
          <Link href="/login" className="font-medium text-bone underline decoration-ember underline-offset-4">
            Back to login
          </Link>
        </p>
      }
    >
      <Suspense fallback={<div className="h-72 animate-pulse border hairline bg-coal" aria-hidden />}>
        <ForgotPasswordForm />
      </Suspense>
    </AuthShell>
  );
}
