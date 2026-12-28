import { pageMetadata } from "@/i18n/pageMetadata";
import { CreateInvoiceView } from "@/features/invoices/components/CreateInvoiceView";

export const generateMetadata = () => pageMetadata("newInvoice");

export default function NewInvoice() {
  return <CreateInvoiceView />;
}
