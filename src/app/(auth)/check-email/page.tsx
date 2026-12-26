import { CheckEmailView } from "@/features/auth/components/CheckEmailView";
import { pageMetadata } from "@/i18n/pageMetadata";

export const generateMetadata = () => pageMetadata("checkEmail");

export default async function CheckEmail({
  searchParams,
}: {
  searchParams: Promise<{
    email?: string | string[];
    sent?: string | string[];
  }>;
}) {
  const { email, sent } = await searchParams;

  return (
    <CheckEmailView
      email={typeof email === "string" ? email : undefined}
      justSent={sent === "1"}
    />
  );
}
