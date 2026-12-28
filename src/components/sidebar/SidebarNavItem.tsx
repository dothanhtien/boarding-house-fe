import Link from "next/link";
import { useTranslations } from "next-intl";
import { type NavItem } from "@/components/sidebar/navItems";
import { ChevronDownIcon } from "@/icons/index";

interface SidebarNavItemProps {
  nav: NavItem;
  index: number;
  menuType: "main" | "others";
  isExpanded: boolean;
  isHovered: boolean;
  isMobileOpen: boolean;
  isSubmenuOpen: boolean;
  subMenuHeight: number;
  isActive: (path: string) => boolean;
  onSubmenuToggle: (index: number, menuType: "main" | "others") => void;
  setSubMenuRef: (el: HTMLDivElement | null) => void;
  // Count shown next to the item (e.g. tasks needing attention); hidden when 0
  badge?: number;
}

export const SidebarNavItem: React.FC<SidebarNavItemProps> = ({
  nav,
  index,
  menuType,
  isExpanded,
  isHovered,
  isMobileOpen,
  isSubmenuOpen,
  subMenuHeight,
  isActive,
  onSubmenuToggle,
  setSubMenuRef,
  badge = 0,
}) => {
  const t = useTranslations("navigation");
  const showText = isExpanded || isHovered || isMobileOpen;
  const badgeLabel = badge > 99 ? "99+" : String(badge);

  return (
    <li>
      {nav.subItems ? (
        <button
          onClick={() => onSubmenuToggle(index, menuType)}
          className={`menu-item group ${
            isSubmenuOpen ? "menu-item-active" : "menu-item-inactive"
          } cursor-pointer ${
            !isExpanded && !isHovered ? "lg:justify-center" : "lg:justify-start"
          }`}
        >
          <span
            className={` ${
              isSubmenuOpen
                ? "menu-item-icon-active"
                : "menu-item-icon-inactive"
            }`}
          >
            <nav.icon />
          </span>
          {showText && (
            <span className={`menu-item-text`}>
              {t(`items.${nav.labelKey}`)}
            </span>
          )}
          {showText && (
            <ChevronDownIcon
              className={`ml-auto h-5 w-5 transition-transform duration-200 ${
                isSubmenuOpen ? "text-brand-500 rotate-180" : ""
              }`}
            />
          )}
        </button>
      ) : (
        nav.path && (
          <Link
            href={nav.path}
            className={`menu-item group ${
              isActive(nav.path) ? "menu-item-active" : "menu-item-inactive"
            }`}
          >
            <span
              className={`relative ${
                isActive(nav.path)
                  ? "menu-item-icon-active"
                  : "menu-item-icon-inactive"
              }`}
            >
              <nav.icon />
              {badge > 0 && !showText && (
                <span className="bg-error-500 absolute -top-1 -right-1 h-2 w-2 rounded-full ring-2 ring-white dark:ring-gray-900" />
              )}
            </span>
            {showText && (
              <span className={`menu-item-text`}>
                {t(`items.${nav.labelKey}`)}
              </span>
            )}
            {badge > 0 && showText && (
              <span
                className="bg-error-500 ml-auto rounded-full px-2 py-0.5 text-xs font-medium text-white"
                aria-label={t("needAttention", { count: badge })}
              >
                {badgeLabel}
              </span>
            )}
          </Link>
        )
      )}
      {nav.subItems && showText && (
        <div
          ref={setSubMenuRef}
          className="overflow-hidden transition-all duration-300"
          style={{
            height: isSubmenuOpen ? `${subMenuHeight}px` : "0px",
          }}
        >
          <ul className="mt-2 ml-9 space-y-1">
            {nav.subItems.map((subItem) => (
              <li key={subItem.path}>
                <Link
                  href={subItem.path}
                  className={`menu-dropdown-item ${
                    isActive(subItem.path)
                      ? "menu-dropdown-item-active"
                      : "menu-dropdown-item-inactive"
                  }`}
                >
                  {t(`items.${subItem.labelKey}`)}
                  <span className="ml-auto flex items-center gap-1">
                    {subItem.new && (
                      <span
                        className={`ml-auto ${
                          isActive(subItem.path)
                            ? "menu-dropdown-badge-active"
                            : "menu-dropdown-badge-inactive"
                        } menu-dropdown-badge`}
                      >
                        new
                      </span>
                    )}
                    {subItem.pro && (
                      <span
                        className={`ml-auto ${
                          isActive(subItem.path)
                            ? "menu-dropdown-badge-active"
                            : "menu-dropdown-badge-inactive"
                        } menu-dropdown-badge`}
                      >
                        pro
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </li>
  );
};
