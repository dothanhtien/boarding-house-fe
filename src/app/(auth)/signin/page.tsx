import { Metadata } from "next";
import SignInForm from "@/features/auth/components/SignInForm";

export const metadata: Metadata = {
  title: "Sign In | Boarding House",
  description:
    "Sign in to your Boarding House account to manage your properties, tenants, and bookings.",
};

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
