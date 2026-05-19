import Link from "next/link";
import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function VerifyEmailPage() {
  return (
    <Card className="text-center animate-slide-up">
      <div className="mb-4 flex justify-center">
        <div className="flex size-16 items-center justify-center rounded-full bg-brand-100">
          <MailCheck className="size-8 text-brand-600" />
        </div>
      </div>
      <h1 className="text-2xl font-bold text-gray-900">Check your email</h1>
      <p className="mt-2 text-sm text-gray-500">
        We sent a verification link to your email address. Click the link to
        activate your account.
      </p>
      <p className="mt-4 text-xs text-gray-400">
        Didn&apos;t receive it? Check your spam folder or{" "}
        <Link href="/signup" className="text-brand-600 hover:underline">
          try again
        </Link>
        .
      </p>
      <div className="mt-6">
        <Button asChild variant="outline" fullWidth>
          <Link href="/login">Back to sign in</Link>
        </Button>
      </div>
    </Card>
  );
}
