import { useSidebar } from "@/context/SidebarContext";
import React from "react";

const Backdrop: React.FC = () => {
  const { isMobileOpen, toggleMobileSidebar } = useSidebar();

  return (
    <div
      aria-hidden
      className={`fixed inset-0 z-40 bg-gray-900/50 transition-opacity duration-300 ease-in-out lg:hidden ${
        isMobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
      onClick={isMobileOpen ? toggleMobileSidebar : undefined}
    />
  );
};

export default Backdrop;
