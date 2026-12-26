import { VerifyEmailView } from "@/features/auth/components/VerifyEmailView";
import { pageMetadata } from "@/i18n/pageMetadata";

export const generateMetadata = () => pageMetadata("verifyEmail");

export default async function VerifyEmail({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const { token } = await searchParams;

  return (
    <VerifyEmailView token={typeof token === "string" ? token : undefined} />
  );
}
