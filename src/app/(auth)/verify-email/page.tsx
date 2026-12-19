import { Metadata } from "next";
import { VerifyEmailView } from "@/features/auth/components/VerifyEmailView";

export const metadata: Metadata = {
  title: "Verify your email | Boarding House",
  description: "Confirm your email address for your Boarding House account.",
};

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
