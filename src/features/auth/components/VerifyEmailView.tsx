"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { CircleCheck, CircleX, MailCheck } from "lucide-react";
import Button from "@/components/ui/button/Button";
import { ROUTES } from "@/config/routeDefinition";
import { HttpStatus } from "@/enums/httpStatus";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import type { ApiError } from "@/lib/axios";
import { hasSessionMarker } from "@/utils/sessionMarker";
import { useVerifyEmail } from "../mutations";
import { AuthPanel } from "./AuthPanel";
import { ResendVerificationForm } from "./ResendVerificationForm";

const linkClassName = "text-brand-500 hover:text-brand-600 dark:text-brand-400";

const InvalidLink: React.FC = () => {
  const t = useTranslations("auth");
  const router = useRouter();

  return (
    <AuthPanel
      title={t("invalidLinkTitle")}
      description={<p>{t("verifyEmail.invalidLink")}</p>}
      icon={<CircleX className="text-error-500 h-10 w-10" aria-hidden />}
    >
      <ResendVerificationForm
        submitLabel={t("verifyEmail.sendNewLink")}
        onSent={(email) =>
          router.push(ROUTES.checkEmail({ email, sent: true }))
        }
      />
      <p className="mt-6 text-sm text-gray-700 dark:text-gray-400">
        {t.rich("alreadyVerified", {
          link: (chunks) => (
            <Link href={ROUTES.signIn} className={linkClassName}>
              {chunks}
            </Link>
          ),
        })}
      </p>
    </AuthPanel>
  );
};

const Verified: React.FC = () => {
  const t = useTranslations("auth");
  const router = useRouter();
  const [isSignedIn] = useState(hasSessionMarker);

  return (
    <AuthPanel
      title={t("verifyEmail.verifiedTitle")}
      description={
        <p>
          {isSignedIn
            ? t("verifyEmail.verifiedSignedIn")
            : t("verifyEmail.verifiedSignedOut")}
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
        {isSignedIn ? t("verifyEmail.goHome") : t("signIn.submit")}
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
  const t = useTranslations("auth.verifyEmail");
  const localizeApiError = useLocalizeApiError();
  const token = rawToken?.trim() ?? "";
  const verifyMutation = useVerifyEmail();
  const [error, setError] = useState<ApiError | null>(null);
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
          setError(apiError);
        },
      },
    );
  };

  return (
    <AuthPanel
      title={t("title")}
      description={<p>{t("description")}</p>}
      icon={<MailCheck className="text-brand-500 h-10 w-10" aria-hidden />}
    >
      {error && (
        <p className="text-error-500 mb-4 text-sm" role="alert">
          {localizeApiError(error).message}
        </p>
      )}
      <Button
        size="sm"
        className="w-full"
        disabled={verifyMutation.isPending}
        onClick={handleVerify}
      >
        {verifyMutation.isPending ? t("submitting") : t("submit")}
      </Button>
    </AuthPanel>
  );
};
