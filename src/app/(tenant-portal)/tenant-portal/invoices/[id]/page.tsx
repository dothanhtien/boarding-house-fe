import { MyInvoiceDetailView } from "@/features/tenant-portal/components/MyInvoiceDetailView";
import { pageMetadata } from "@/i18n/pageMetadata";

export const generateMetadata = () => pageMetadata("tenantPortalInvoiceDetail");

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <MyInvoiceDetailView invoiceId={id} />;
}
