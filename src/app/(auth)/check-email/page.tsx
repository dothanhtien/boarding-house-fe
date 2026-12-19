import { Metadata } from "next";
import { CheckEmailView } from "@/features/auth/components/CheckEmailView";

export const metadata: Metadata = {
  title: "Check your email | Boarding House",
  description: "Verify your email address to finish creating your account.",
};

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
