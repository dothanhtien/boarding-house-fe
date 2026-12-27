"use client";
import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useSidebar } from "../context/SidebarContext";
import { useTheme } from "../context/ThemeContext";
import { useAllowedNavItems } from "@/hooks/useAllowedNavItems";
import { useWorkspaceHomePath } from "@/hooks/useWorkspaceHomePath";
import {
  type NavItem,
  WORKSPACE_HOME_PATHS,
} from "@/components/sidebar/navItems";
import { SidebarNavItem } from "@/components/sidebar/SidebarNavItem";
import { ROUTES } from "@/config/routeDefinition";
import { useTaskSummary } from "@/features/tasks/queries";
import { HorizontaLDots } from "../icons";

const othersItems: NavItem[] = [];

const AppSidebar: React.FC = () => {
  const t = useTranslations();
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const { theme } = useTheme();
  const pathname = usePathname();

  const visibleNavItems = useAllowedNavItems();
  const homePath = useWorkspaceHomePath();

  const showsTasks = visibleNavItems.some(
    (item) => item.path === ROUTES.tasks(),
  );
  const { data: taskSummary } = useTaskSummary({}, { enabled: showsTasks });
  const navBadges: Record<string, number> = {
    [ROUTES.tasks()]: taskSummary
      ? taskSummary.overdue + taskSummary.dueToday
      : 0,
  };

  const renderMenuItems = (
    navItems: NavItem[],
    menuType: "main" | "others",
  ) => (
    <ul className="flex flex-col gap-1">
      {navItems.map((nav, index) => (
        <SidebarNavItem
          key={nav.path ?? nav.labelKey}
          nav={nav}
          index={index}
          menuType={menuType}
          isExpanded={isExpanded}
          isHovered={isHovered}
          isMobileOpen={isMobileOpen}
          isSubmenuOpen={
            openSubmenu?.type === menuType && openSubmenu?.index === index
          }
          subMenuHeight={subMenuHeight[`${menuType}-${index}`] || 0}
          isActive={isActive}
          onSubmenuToggle={handleSubmenuToggle}
          badge={nav.path ? navBadges[nav.path] : undefined}
          setSubMenuRef={(el) => {
            subMenuRefs.current[`${menuType}-${index}`] = el;
          }}
        />
      ))}
    </ul>
  );

  const [openSubmenu, setOpenSubmenu] = useState<{
    type: "main" | "others";
    index: number;
  } | null>(null);
  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>(
    {},
  );
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const isActive = useCallback(
    (path: string) =>
      WORKSPACE_HOME_PATHS.includes(path)
        ? pathname === path
        : pathname === path || pathname.startsWith(`${path}/`),
    [pathname],
  );

  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);

    let matchedSubmenu: { type: "main" | "others"; index: number } | null =
      null;
    (["main", "others"] as const).forEach((menuType) => {
      const items = menuType === "main" ? visibleNavItems : othersItems;
      items.forEach((nav, index) => {
        if (nav.subItems) {
          nav.subItems.forEach((subItem) => {
            if (isActive(subItem.path)) {
              matchedSubmenu = { type: menuType, index };
            }
          });
        }
      });
    });
    setOpenSubmenu(matchedSubmenu);
  }

  useEffect(() => {
    // Set the height of the submenu items when the submenu is opened
    if (openSubmenu !== null) {
      const key = `${openSubmenu.type}-${openSubmenu.index}`;
      if (subMenuRefs.current[key]) {
        setSubMenuHeight((prevHeights) => ({
          ...prevHeights,
          [key]: subMenuRefs.current[key]?.scrollHeight || 0,
        }));
      }
    }
  }, [openSubmenu]);

  const handleSubmenuToggle = (index: number, menuType: "main" | "others") => {
    setOpenSubmenu((prevOpenSubmenu) => {
      if (
        prevOpenSubmenu &&
        prevOpenSubmenu.type === menuType &&
        prevOpenSubmenu.index === index
      ) {
        return null;
      }
      return { type: menuType, index };
    });
  };

  return (
    <aside
      className={`fixed top-16 bottom-0 left-0 z-50 flex flex-col border-r border-gray-200 bg-white px-5 text-gray-900 transition-all duration-300 ease-in-out lg:top-0 dark:border-gray-800 dark:bg-gray-900 ${
        isExpanded || isMobileOpen
          ? "w-[290px]"
          : isHovered
            ? "w-[290px]"
            : "w-[90px]"
      } ${isMobileOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`flex py-8 ${
          !isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
        }`}
      >
        <Link href={homePath}>
          {isExpanded || isHovered || isMobileOpen ? (
            <Image
              src={
                theme === "dark"
                  ? "/images/logo/logo-dark.svg"
                  : "/images/logo/logo.svg"
              }
              alt={t("common.logoAlt")}
              width={200}
              height={32}
              priority
            />
          ) : (
            <Image
              src="/images/logo/logo-icon.svg"
              alt={t("common.logoAlt")}
              width={32}
              height={32}
              priority
            />
          )}
        </Link>
      </div>
      <div className="no-scrollbar flex flex-col overflow-y-auto duration-300 ease-linear">
        <nav className="mb-6">
          <div className="flex flex-col gap-4">
            <div>
              <h2
                className={`mb-4 flex text-xs leading-[20px] text-gray-400 uppercase ${
                  !isExpanded && !isHovered
                    ? "lg:justify-center"
                    : "justify-start"
                }`}
              >
                {isExpanded || isHovered || isMobileOpen ? (
                  t("navigation.menu")
                ) : (
                  <HorizontaLDots />
                )}
              </h2>
              {renderMenuItems(visibleNavItems, "main")}
            </div>
          </div>
        </nav>
      </div>
    </aside>
  );
};

export default AppSidebar;
