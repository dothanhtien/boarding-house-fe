import type { Metadata } from "next";
import { GenerationRunsView } from "@/features/invoices/components/GenerationRunsView";

export const metadata: Metadata = {
  title: "Invoice Generation History | Boarding House",
  description: "Bulk invoice generation runs in the Boarding House system",
};

export default function InvoiceGenerationRuns() {
  return <GenerationRunsView />;
}
