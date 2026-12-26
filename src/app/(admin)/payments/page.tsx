import { pageMetadata } from "@/i18n/pageMetadata";
import { PaymentsView } from "@/features/payments/components/PaymentsView";

export const generateMetadata = () => pageMetadata("payments");

export default function Payments() {
  return <PaymentsView />;
}
