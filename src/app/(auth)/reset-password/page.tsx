import { Metadata } from "next";
import { ResetPasswordView } from "@/features/auth/components/ResetPasswordView";

export const metadata: Metadata = {
  title: "Reset password | Boarding House",
  description: "Set a new password for your Boarding House account.",
};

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
