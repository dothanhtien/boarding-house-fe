"use client";

import React from "react";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { ROUTES } from "@/config/routeDefinition";
import { useLocalizedSchema } from "@/i18n/translator";
import { normalizeEmail } from "@/utils/email";
import {
  RESEND_COOLDOWN_SECONDS,
  UNVERIFIED_ACCOUNT_RETENTION_DAYS,
} from "../constants";
import { buildResendVerificationSchema } from "../schemas";
import { AuthPanel } from "./AuthPanel";
import { ResendVerificationForm } from "./ResendVerificationForm";

interface CheckEmailViewProps {
  /** `?email=`: the address the link was (or will be) sent to. */
  email?: string;
  /** `?sent=1`: a link was just sent, so resending starts locked. */
  justSent?: boolean;
}

export const CheckEmailView: React.FC<CheckEmailViewProps> = ({
  email: emailParam = "",
  justSent = false,
}) => {
  const schema = useLocalizedSchema(buildResendVerificationSchema);
  // A missing or malformed ?email= falls back to the email input: with a fixed
  // email the input is hidden, so its validation error would never show.
  const email = schema.safeParse({ email: emailParam }).success
    ? normalizeEmail(emailParam)
    : undefined;

  const description = !email ? (
    <p>Enter your email and we&apos;ll send you a new verification link.</p>
  ) : justSent ? (
    <p>
      We&apos;ve sent a verification link to{" "}
      <span className="font-medium text-gray-800 dark:text-white/90">
        {email}
      </span>
      . Open it to finish creating your account.
    </p>
  ) : (
    <p>
      <span className="font-medium text-gray-800 dark:text-white/90">
        {email}
      </span>{" "}
      hasn&apos;t been verified yet. Send yourself a verification link, then
      open it before signing in.
    </p>
  );

  return (
    <AuthPanel
      title="Check your email"
      description={description}
      icon={<MailCheck className="text-brand-500 h-10 w-10" aria-hidden />}
    >
      <ResendVerificationForm
        email={email}
        initialCooldownSeconds={email && justSent ? RESEND_COOLDOWN_SECONDS : 0}
        submitLabel={
          email && !justSent ? "Send verification link" : "Resend link"
        }
      />

      <ul className="mt-6 list-disc space-y-1 pl-5 text-sm text-gray-500 dark:text-gray-400">
        <li>The link expires after 24 hours and works only once.</li>
        <li>Can&apos;t find it? Check your spam folder.</li>
        <li>
          Accounts that aren&apos;t verified within{" "}
          {UNVERIFIED_ACCOUNT_RETENTION_DAYS} days are removed.
        </li>
      </ul>

      <p className="mt-6 text-sm text-gray-700 dark:text-gray-400">
        Already verified?{" "}
        <Link
          href={ROUTES.signInWith({ identifier: email })}
          className="text-brand-500 hover:text-brand-600 dark:text-brand-400"
        >
          Sign in
        </Link>
      </p>
    </AuthPanel>
  );
};
