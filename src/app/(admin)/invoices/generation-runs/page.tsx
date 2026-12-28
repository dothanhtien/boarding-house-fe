import { pageMetadata } from "@/i18n/pageMetadata";
import { GenerationRunsView } from "@/features/invoices/components/GenerationRunsView";

export const generateMetadata = () => pageMetadata("invoiceGenerationRuns");

export default function InvoiceGenerationRuns() {
  return <GenerationRunsView />;
}
