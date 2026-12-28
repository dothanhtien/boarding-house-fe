import SignInForm from "@/features/auth/components/SignInForm";
import { pageMetadata } from "@/i18n/pageMetadata";

export const generateMetadata = () => pageMetadata("signIn");

export default async function SignIn({
  searchParams,
}: {
  searchParams: Promise<{
    identifier?: string | string[];
    verified?: string | string[];
    reset?: string | string[];
  }>;
}) {
  const { identifier, verified, reset } = await searchParams;

  return (
    <SignInForm
      initialIdentifier={typeof identifier === "string" ? identifier : ""}
      justVerified={verified === "1"}
      justResetPassword={reset === "1"}
    />
  );
}
