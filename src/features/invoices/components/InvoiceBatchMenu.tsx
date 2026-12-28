import React, { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import Button from "@/components/ui/button/Button";
import { Dropdown } from "@/components/ui/dropdown/Dropdown";
import { DropdownItem } from "@/components/ui/dropdown/DropdownItem";
import { ROUTES } from "@/config/routeDefinition";
import { ChevronDownIcon } from "@/icons";

const ITEM_CLASS_NAME =
  "block w-full rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5";

interface InvoiceBatchMenuProps {
  className?: string;
  onGenerate: () => void;
  onSend: () => void;
}

export const InvoiceBatchMenu: React.FC<InvoiceBatchMenuProps> = ({
  className = "",
  onGenerate,
  onSend,
}) => {
  const t = useTranslations("invoices");
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const close = () => setIsOpen(false);

  const closeAndFocusButton = () => {
    close();
    buttonRef.current?.focus();
  };

  const openModal = (open: () => void) => {
    closeAndFocusButton();
    open();
  };

  return (
    <div
      className={`relative ${className}`}
      onKeyDown={(event) => {
        if (isOpen && event.key === "Escape") closeAndFocusButton();
      }}
    >
      <Button
        ref={buttonRef}
        type="button"
        size="sm"
        variant="outline"
        className="dropdown-toggle w-full"
        ariaExpanded={isOpen}
        endIcon={
          <ChevronDownIcon
            className={`h-5 w-5 transition-transform ${isOpen ? "rotate-180" : ""}`}
          />
        }
        onClick={() => setIsOpen((prev) => !prev)}
      >
        {t("batchMenu.label")}
      </Button>

      <Dropdown
        isOpen={isOpen}
        onClose={close}
        className="left-0 w-60 p-2 sm:left-auto"
      >
        <DropdownItem
          baseClassName={ITEM_CLASS_NAME}
          onClick={() => openModal(onGenerate)}
        >
          {t("batchMenu.generate")}
        </DropdownItem>
        <DropdownItem
          baseClassName={ITEM_CLASS_NAME}
          onClick={() => openModal(onSend)}
        >
          {t("batchMenu.send")}
        </DropdownItem>
        <div className="my-1 border-t border-gray-100 dark:border-white/5" />
        <DropdownItem
          tag="a"
          href={ROUTES.invoiceGenerationRuns()}
          baseClassName={ITEM_CLASS_NAME}
          onItemClick={close}
        >
          {t("generationHistory")}
        </DropdownItem>
      </Dropdown>
    </div>
  );
};
