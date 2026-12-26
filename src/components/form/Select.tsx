"use client";

import React, {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { CheckLineIcon, ChevronDownIcon } from "@/icons";

interface Option {
  value: string;
  label: string;
}

interface SelectProps {
  id?: string;
  options: Option[];
  placeholder?: string;
  onChange: (value: string) => void;
  className?: string;
  value?: string;
  error?: boolean;
  disabled?: boolean;
}

interface MenuPosition {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
  placement: "bottom" | "top";
}

const MENU_GAP = 8;
const MENU_MAX_HEIGHT = 240;
const VIEWPORT_PADDING = 8;
const TYPEAHEAD_RESET_MS = 500;

const normalizeForSearch = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLocaleLowerCase();

export const findTypeaheadMatch = (
  labels: string[],
  query: string,
  startIndex: number,
): number => {
  const needle = normalizeForSearch(query);
  if (!needle) return -1;
  for (let offset = 0; offset < labels.length; offset++) {
    const index = (startIndex + offset) % labels.length;
    if (normalizeForSearch(labels[index]).startsWith(needle)) return index;
  }
  return -1;
};

export const Select: React.FC<SelectProps> = ({
  id,
  options,
  placeholder: placeholderProp,
  onChange,
  className = "",
  value = "",
  error = false,
  disabled = false,
}) => {
  const t = useTranslations("ui.select");
  const placeholder = placeholderProp ?? t("placeholder");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [position, setPosition] = useState<MenuPosition | null>(null);
  const [menuLabel, setMenuLabel] = useState<string>();
  const typeaheadRef = useRef({ query: "", timer: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const listboxId = useId();

  const items: Option[] = [{ value: "", label: placeholder }, ...options];
  const selectedOption = options.find((option) => option.value === value);
  const isMenuMounted = isOpen && position !== null;

  // Close the menu if the field gets disabled while it is open.
  if (disabled && isOpen) setIsOpen(false);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const spaceBelow =
      window.innerHeight - rect.bottom - MENU_GAP - VIEWPORT_PADDING;
    const spaceAbove = rect.top - MENU_GAP - VIEWPORT_PADDING;
    const placement =
      spaceBelow < MENU_MAX_HEIGHT && spaceAbove > spaceBelow
        ? "top"
        : "bottom";

    setPosition({
      top:
        placement === "bottom" ? rect.bottom + MENU_GAP : rect.top - MENU_GAP,
      left: rect.left,
      width: rect.width,
      maxHeight: Math.min(
        MENU_MAX_HEIGHT,
        placement === "bottom" ? spaceBelow : spaceAbove,
      ),
      placement,
    });
  }, []);

  const open = (initialIndex?: number) => {
    if (disabled) return;
    const selectedIndex = items.findIndex((item) => item.value === value);
    setActiveIndex(initialIndex ?? (selectedIndex === -1 ? 0 : selectedIndex));
    setMenuLabel(
      triggerRef.current?.labels?.[0]?.textContent?.trim() || placeholder,
    );
    setIsOpen(true);
  };

  const handleTypeahead = (event: React.KeyboardEvent): boolean => {
    const { key, ctrlKey, metaKey, altKey } = event;
    if (key.length !== 1 || ctrlKey || metaKey || altKey) return false;

    const typeahead = typeaheadRef.current;
    if (key === " " && !typeahead.query) return false;

    window.clearTimeout(typeahead.timer);
    typeahead.timer = window.setTimeout(() => {
      typeahead.query = "";
    }, TYPEAHEAD_RESET_MS);

    const isRepeat = typeahead.query.length === 1 && typeahead.query === key;
    typeahead.query = isRepeat ? key : typeahead.query + key;

    const currentIndex = isOpen
      ? activeIndex
      : items.findIndex((item) => item.value === value);
    const startIndex =
      typeahead.query.length === 1
        ? currentIndex + 1
        : Math.max(currentIndex, 0);
    const match = findTypeaheadMatch(
      items.map((item) => item.label),
      typeahead.query,
      startIndex,
    );

    event.preventDefault();
    if (match === -1) return true;
    if (isOpen) setActiveIndex(match);
    else open(match);
    return true;
  };

  const close = (focusTrigger = true) => {
    setIsOpen(false);
    if (focusTrigger) triggerRef.current?.focus();
  };

  const select = (option: Option) => {
    if (option.value !== value) onChange(option.value);
    close();
  };

  useLayoutEffect(() => {
    if (isOpen) updatePosition();
  }, [isOpen, updatePosition]);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        !triggerRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        close(false);
      }
    };
    const handleScroll = (event: Event) => {
      if (menuRef.current?.contains(event.target as Node)) return;
      updatePosition();
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", handleScroll, true);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [isOpen, updatePosition]);

  useEffect(() => {
    const typeahead = typeaheadRef.current;
    return () => window.clearTimeout(typeahead.timer);
  }, []);

  useEffect(() => {
    if (!isMenuMounted || activeIndex < 0) return;
    const activeItem = menuRef.current?.children[activeIndex] as
      HTMLElement | undefined;
    activeItem?.scrollIntoView?.({ block: "nearest" });
  }, [isMenuMounted, activeIndex]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (handleTypeahead(event)) return;

    if (!isOpen) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        open();
      }
      return;
    }

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActiveIndex((index) => Math.min(index + 1, items.length - 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex((index) => Math.max(index - 1, 0));
        break;
      case "Home":
        event.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        event.preventDefault();
        setActiveIndex(items.length - 1);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        if (items[activeIndex]) select(items[activeIndex]);
        break;
      case "Escape":
        event.preventDefault();
        close();
        break;
      case "Tab":
        close(false);
        break;
    }
  };

  const stateClasses = disabled
    ? "cursor-not-allowed border-gray-300 bg-gray-50 text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400"
    : `${
        error
          ? "border-red-500 dark:border-red-500"
          : `border-gray-300 dark:border-gray-700 ${isOpen ? "border-brand-300 ring-brand-500/10 dark:border-brand-800 ring-3" : "focus:border-brand-300 focus:ring-brand-500/10 dark:focus:border-brand-800"}`
      } bg-white dark:bg-gray-900 ${
        selectedOption
          ? "text-gray-800 dark:text-white/90"
          : "text-gray-400 dark:text-gray-400"
      }`;

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listboxId : undefined}
        aria-activedescendant={
          isOpen && activeIndex >= 0
            ? `${listboxId}-option-${activeIndex}`
            : undefined
        }
        aria-invalid={error || undefined}
        disabled={disabled}
        onClick={() => (isOpen ? close() : open())}
        onKeyDown={handleKeyDown}
        className={`shadow-theme-xs flex h-11 w-full items-center justify-between gap-2 rounded-lg border px-4 py-2.5 text-left text-sm focus:ring-3 focus:outline-hidden ${stateClasses} ${className}`}
      >
        <span className="truncate">{selectedOption?.label ?? placeholder}</span>
        <ChevronDownIcon
          className={`h-5 w-5 shrink-0 text-gray-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isMenuMounted &&
        createPortal(
          <ul
            ref={menuRef}
            id={listboxId}
            role="listbox"
            aria-label={menuLabel}
            style={{
              left: position.left,
              width: position.width,
              maxHeight: position.maxHeight,
              ...(position.placement === "bottom"
                ? { top: position.top }
                : { bottom: window.innerHeight - position.top }),
            }}
            className="shadow-theme-lg dark:bg-gray-dark custom-scrollbar fixed z-100000 overflow-y-auto rounded-xl border border-gray-200 bg-white p-1.5 dark:border-gray-800"
          >
            {items.map((item, index) => {
              const isSelected = item.value === value;
              const isActive = index === activeIndex;
              return (
                <li
                  key={item.value || "__placeholder"}
                  id={`${listboxId}-option-${index}`}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => select(item)}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-md px-3 py-2 text-sm ${
                    isSelected
                      ? "text-brand-500 dark:text-brand-400"
                      : item.value === ""
                        ? "text-gray-400"
                        : "text-gray-700 dark:text-gray-300"
                  } ${isActive ? "bg-gray-100 dark:bg-white/5" : ""}`}
                >
                  <span className="truncate">{item.label}</span>
                  {isSelected && item.value !== "" && (
                    <CheckLineIcon className="h-4 w-4 shrink-0" />
                  )}
                </li>
              );
            })}
          </ul>,
          document.body,
        )}
    </>
  );
};
