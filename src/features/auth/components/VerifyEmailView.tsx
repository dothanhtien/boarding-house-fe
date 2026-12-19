"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleCheck, CircleX, MailCheck } from "lucide-react";
import Button from "@/components/ui/button/Button";
import { ROUTES } from "@/config/routeDefinition";
import { HttpStatus } from "@/enums/httpStatus";
import type { ApiError } from "@/lib/axios";
import { hasSessionMarker } from "@/utils/sessionMarker";
import { useVerifyEmail } from "../mutations";
import { AuthPanel } from "./AuthPanel";
import { ResendVerificationForm } from "./ResendVerificationForm";

const linkClassName = "text-brand-500 hover:text-brand-600 dark:text-brand-400";

const InvalidLink: React.FC = () => {
  const router = useRouter();

  return (
    <AuthPanel
      title="This link is invalid or has expired"
      description={
        <p>
          Verification links expire after 24 hours and work only once. Enter
          your email to get a new one.
        </p>
      }
      icon={<CircleX className="text-error-500 h-10 w-10" aria-hidden />}
    >
      <ResendVerificationForm
        submitLabel="Send new link"
        onSent={(email) =>
          router.push(ROUTES.checkEmail({ email, sent: true }))
        }
      />
      <p className="mt-6 text-sm text-gray-700 dark:text-gray-400">
        Already verified?{" "}
        <Link href={ROUTES.signIn} className={linkClassName}>
          Sign in
        </Link>
      </p>
    </AuthPanel>
  );
};

const Verified: React.FC = () => {
  const router = useRouter();
  const [isSignedIn] = useState(hasSessionMarker);

  return (
    <AuthPanel
      title="Email verified"
      description={
        <p>
          {isSignedIn
            ? "Thanks! Your email address is confirmed."
            : "Your email address is confirmed. You can now sign in with it."}
        </p>
      }
      icon={<CircleCheck className="text-success-500 h-10 w-10" aria-hidden />}
    >
      <Button
        size="sm"
        className="w-full"
        onClick={() =>
          router.push(
            isSignedIn
              ? ROUTES.dashboard
              : ROUTES.signInWith({ verified: true }),
          )
        }
      >
        {isSignedIn ? "Go to home" : "Sign in"}
      </Button>
    </AuthPanel>
  );
};

interface VerifyEmailViewProps {
  /** `?token=` from the link in the email. */
  token?: string;
}

export const VerifyEmailView: React.FC<VerifyEmailViewProps> = ({
  token: rawToken,
}) => {
  const token = rawToken?.trim() ?? "";
  const verifyMutation = useVerifyEmail();
  const [error, setError] = useState<string | null>(null);
  const [isInvalid, setIsInvalid] = useState(false);

  if (!token || isInvalid) return <InvalidLink />;
  if (verifyMutation.isSuccess) return <Verified />;

  const handleVerify = () => {
    setError(null);
    verifyMutation.mutate(
      { token },
      {
        onError: (apiError: ApiError) => {
          if (apiError.status === HttpStatus.BadRequest) {
            setIsInvalid(true);
            return;
          }
          setError(apiError.message);
        },
      },
    );
  };

  return (
    <AuthPanel
      title="Verify your email"
      description={<p>Confirm this is your email address.</p>}
      icon={<MailCheck className="text-brand-500 h-10 w-10" aria-hidden />}
    >
      {error && (
        <p className="text-error-500 mb-4 text-sm" role="alert">
          {error}
        </p>
      )}
      <Button
        size="sm"
        className="w-full"
        disabled={verifyMutation.isPending}
        onClick={handleVerify}
      >
        {verifyMutation.isPending ? "Verifying..." : "Verify email"}
      </Button>
    </AuthPanel>
  );
};
