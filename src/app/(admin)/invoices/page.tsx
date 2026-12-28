import { pageMetadata } from "@/i18n/pageMetadata";
import { InvoicesView } from "@/features/invoices/components/InvoicesView";

export const generateMetadata = () => pageMetadata("invoices");

export default function Invoices() {
  return <InvoicesView />;
}
