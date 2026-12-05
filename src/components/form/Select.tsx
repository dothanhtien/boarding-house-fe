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

export const Select: React.FC<SelectProps> = ({
  id,
  options,
  placeholder = "Select an option",
  onChange,
  className = "",
  value = "",
  error = false,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [position, setPosition] = useState<MenuPosition | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const listboxId = useId();

  const items: Option[] = [{ value: "", label: placeholder }, ...options];
  const selectedOption = options.find((option) => option.value === value);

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

  const open = () => {
    if (disabled) return;
    const selectedIndex = items.findIndex((item) => item.value === value);
    setActiveIndex(selectedIndex === -1 ? 0 : selectedIndex);
    setIsOpen(true);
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
    if (!isOpen || activeIndex < 0) return;
    const activeItem = menuRef.current?.children[activeIndex] as
      HTMLElement | undefined;
    activeItem?.scrollIntoView?.({ block: "nearest" });
  }, [isOpen, activeIndex]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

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

      {isOpen &&
        position &&
        createPortal(
          <ul
            ref={menuRef}
            id={listboxId}
            role="listbox"
            aria-labelledby={id}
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
