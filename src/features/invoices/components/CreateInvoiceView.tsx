"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PageTitle } from "@/components/common/PageTitle";
import { BackLink } from "@/components/ui/back-link/BackLink";
import { ROUTES } from "@/config/routeDefinition";
import { CreateInvoiceForm } from "./CreateInvoiceForm";

export const CreateInvoiceView: React.FC = () => {
  const t = useTranslations("invoices");
  const router = useRouter();

  return (
    <div>
      <PageTitle title={t("newInvoice")} />

      <BackLink fallbackHref={ROUTES.invoices()} />

      <CreateInvoiceForm
        onCreated={(invoice) => {
          toast.success(t("form.created", { number: invoice.invoiceNumber }));
          router.replace(ROUTES.invoiceDetail(invoice.id));
        }}
      />
    </div>
  );
};
