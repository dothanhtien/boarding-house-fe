import { ForgotPasswordView } from "@/features/auth/components/ForgotPasswordView";
import { pageMetadata } from "@/i18n/pageMetadata";

export const generateMetadata = () => pageMetadata("forgotPassword");

export default async function ForgotPassword({
  searchParams,
}: {
  searchParams: Promise<{ email?: string | string[] }>;
}) {
  const { email } = await searchParams;

  return (
    <ForgotPasswordView initialEmail={typeof email === "string" ? email : ""} />
  );
}
