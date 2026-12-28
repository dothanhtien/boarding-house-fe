import { pageMetadata } from "@/i18n/pageMetadata";
import { InvoiceDetailView } from "@/features/invoices/components/InvoiceDetailView";

export const generateMetadata = () => pageMetadata("invoiceDetail");

export default async function InvoiceDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <InvoiceDetailView invoiceId={id} />;
}
