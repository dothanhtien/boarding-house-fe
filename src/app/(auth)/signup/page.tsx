import { Metadata } from "next";
import { SignUpForm } from "@/features/auth/components/SignUpForm";

export const metadata: Metadata = {
  title: "Sign Up | Boarding House",
  description:
    "Create a Boarding House account to start managing your properties, tenants, and bookings.",
};

export default function SignUp() {
  return <SignUpForm />;
}
