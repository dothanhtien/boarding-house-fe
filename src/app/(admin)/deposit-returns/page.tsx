import { pageMetadata } from "@/i18n/pageMetadata";
import { DepositReturnsView } from "@/features/deposit-returns/components/DepositReturnsView";

export const generateMetadata = () => pageMetadata("depositReturns");

export default function DepositReturns() {
  return <DepositReturnsView />;
}
