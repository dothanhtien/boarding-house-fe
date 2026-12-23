import { Metadata } from "next";
import { ForgotPasswordView } from "@/features/auth/components/ForgotPasswordView";

export const metadata: Metadata = {
  title: "Forgot password | Boarding House",
  description:
    "Get a link to reset the password of your Boarding House account.",
};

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
