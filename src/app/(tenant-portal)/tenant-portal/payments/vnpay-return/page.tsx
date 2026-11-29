import type { Metadata } from "next";
import { PaymentGateway } from "@/features/payment-gateways/constants";
import { OnlinePaymentReturnView } from "@/features/tenant-portal/components/OnlinePaymentReturnView";

export const metadata: Metadata = {
  title: "Online payment | Boarding House",
  description: "Online payment result in the Boarding House tenant portal",
};

export default function Page() {
  return <OnlinePaymentReturnView gateway={PaymentGateway.VnPay} />;
}
