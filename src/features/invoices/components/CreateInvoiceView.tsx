"use client";

import React from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PageTitle } from "@/components/common/PageTitle";
import { ROUTES } from "@/config/routeDefinition";
import { ChevronLeftIcon } from "@/icons";
import { CreateInvoiceForm } from "./CreateInvoiceForm";

export const CreateInvoiceView: React.FC = () => {
  const t = useTranslations("invoices");
  const router = useRouter();

  return (
    <div>
      <PageTitle title={t("newInvoice")} />

      <Link
        href={ROUTES.invoices()}
        className="mb-4 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
      >
        <ChevronLeftIcon className="h-5 w-5" />
        {t("backToInvoices")}
      </Link>

      <CreateInvoiceForm
        onCreated={(invoice) => {
          toast.success(t("form.created", { number: invoice.invoiceNumber }));
          router.replace(ROUTES.invoiceDetail(invoice.id));
        }}
      />
    </div>
  );
};
