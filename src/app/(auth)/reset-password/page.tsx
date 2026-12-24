import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = {
  title: "Reset password",
  description: "Set a new Gymmy password.",
  robots: { index: false },
};

export default function Page() {
  return (
    <AuthShell
      title="Reset password"
      description="Choose a new password for your account."
      image={{ src: "/images/prog-home.jpg", alt: "Exercise mat, dumbbells, and resistance bands laid out in a living room", position: "object-[70%_center]" }}
      footer={
        <p>
          Changed your mind?{" "}
          <Link href="/login" className="font-medium text-bone underline decoration-ember underline-offset-4">
            Back to login
          </Link>
        </p>
      }
    >
      <Suspense fallback={<div className="h-72 animate-pulse border hairline bg-coal" aria-hidden />}>
        <ResetPasswordForm />
      </Suspense>
    </AuthShell>
  );
}
