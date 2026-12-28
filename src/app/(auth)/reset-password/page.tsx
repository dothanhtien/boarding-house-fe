import { ResetPasswordView } from "@/features/auth/components/ResetPasswordView";
import { pageMetadata } from "@/i18n/pageMetadata";

export const generateMetadata = () => pageMetadata("resetPassword");

export default async function ResetPassword({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const { token } = await searchParams;

  return (
    <ResetPasswordView token={typeof token === "string" ? token : undefined} />
  );
}
