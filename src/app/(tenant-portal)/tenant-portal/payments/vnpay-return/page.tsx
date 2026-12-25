import { PaymentGateway } from "@/features/payment-gateways/constants";
import { OnlinePaymentReturnView } from "@/features/tenant-portal/components/OnlinePaymentReturnView";
import { pageMetadata } from "@/i18n/pageMetadata";

export const generateMetadata = () => pageMetadata("tenantPortalPaymentReturn");

export default function Page() {
  return <OnlinePaymentReturnView gateway={PaymentGateway.VnPay} />;
}
