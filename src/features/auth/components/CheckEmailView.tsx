"use client";

import React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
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

const highlight = (chunks: React.ReactNode) => (
  <span className="font-medium text-gray-800 dark:text-white/90">{chunks}</span>
);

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
  const t = useTranslations("auth");
  const schema = useLocalizedSchema(buildResendVerificationSchema);
  // A missing or malformed ?email= falls back to the email input: with a fixed
  // email the input is hidden, so its validation error would never show.
  const email = schema.safeParse({ email: emailParam }).success
    ? normalizeEmail(emailParam)
    : undefined;

  const description = !email ? (
    <p>{t("checkEmail.enterEmail")}</p>
  ) : justSent ? (
    <p>{t.rich("checkEmail.sent", { email, b: highlight })}</p>
  ) : (
    <p>{t.rich("checkEmail.notVerified", { email, b: highlight })}</p>
  );

  return (
    <AuthPanel
      title={t("checkEmailTitle")}
      description={description}
      icon={<MailCheck className="text-brand-500 h-10 w-10" aria-hidden />}
    >
      <ResendVerificationForm
        email={email}
        initialCooldownSeconds={email && justSent ? RESEND_COOLDOWN_SECONDS : 0}
        submitLabel={
          email && !justSent ? t("checkEmail.sendLink") : t("resendLink")
        }
      />

      <ul className="mt-6 list-disc space-y-1 pl-5 text-sm text-gray-500 dark:text-gray-400">
        <li>{t("checkEmail.noteExpiry")}</li>
        <li>{t("checkEmail.noteSpam")}</li>
        <li>
          {t("checkEmail.noteRemoval", {
            days: UNVERIFIED_ACCOUNT_RETENTION_DAYS,
          })}
        </li>
      </ul>

      <p className="mt-6 text-sm text-gray-700 dark:text-gray-400">
        {t.rich("alreadyVerified", {
          link: (chunks) => (
            <Link
              href={ROUTES.signInWith({ identifier: email })}
              className="text-brand-500 hover:text-brand-600 dark:text-brand-400"
            >
              {chunks}
            </Link>
          ),
        })}
      </p>
    </AuthPanel>
  );
};
