import { SignUpForm } from "@/features/auth/components/SignUpForm";
import { pageMetadata } from "@/i18n/pageMetadata";

export const generateMetadata = () => pageMetadata("signUp");

export default function SignUp() {
  return <SignUpForm />;
}
