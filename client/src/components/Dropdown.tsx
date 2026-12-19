import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";

import { joinClassNames } from "../utilities/classNames";

export interface DropdownOption<T extends string> {
  value: T;
  label: string;
}

interface DropdownProps<T extends string> {
  label: string;
  options: readonly DropdownOption<T>[];
  value: T;
  icon?: ReactNode;
  onChange: (value: T) => void;
  className?: string;
}

export default function Dropdown<T extends string>({
  label,
  options,
  value,
  icon,
  onChange,
  className,
}: DropdownProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxId = useId();

  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const selectedOption = options[selectedIndex];

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handleMouseDown(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleMouseDown);

    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
    };
  }, [isOpen]);

  function getOptionId(index: number): string {
    return `${listboxId}-option-${index}`;
  }

  function openMenu(initialIndex = -1) {
    setHighlightedIndex(initialIndex);
    setIsOpen(true);
  }

  function closeMenu() {
    setIsOpen(false);
    setHighlightedIndex(-1);
  }

  function selectOption(optionValue: T) {
    onChange(optionValue);
    closeMenu();
    triggerRef.current?.focus();
  }

  function handleTriggerClick() {
    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (options.length === 0) {
      return;
    }

    if (!isOpen) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        openMenu(selectedIndex);
      } else if (event.key === "Home") {
        event.preventDefault();
        openMenu(0);
      } else if (event.key === "End") {
        event.preventDefault();
        openMenu(options.length - 1);
      }
      return;
    }

    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        setHighlightedIndex((current) =>
          current < 0 ? selectedIndex : (current + 1) % options.length,
        );
        break;
      }
      case "ArrowUp": {
        event.preventDefault();
        setHighlightedIndex((current) =>
          current < 0 ? selectedIndex : (current - 1 + options.length) % options.length,
        );
        break;
      }
      case "Home": {
        event.preventDefault();
        setHighlightedIndex(0);
        break;
      }
      case "End": {
        event.preventDefault();
        setHighlightedIndex(options.length - 1);
        break;
      }
      case "Enter":
      case " ": {
        event.preventDefault();
        const target = options[highlightedIndex >= 0 ? highlightedIndex : selectedIndex];
        if (target) {
          selectOption(target.value);
        }
        break;
      }
      case "Escape": {
        event.preventDefault();
        closeMenu();
        break;
      }
      case "Tab": {
        closeMenu();
        break;
      }
    }
  }

  return (
    <div ref={containerRef} className={joinClassNames("relative inline-block", className)}>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-activedescendant={
          isOpen && highlightedIndex >= 0 ? getOptionId(highlightedIndex) : undefined
        }
        onClick={handleTriggerClick}
        onKeyDown={handleKeyDown}
        className={joinClassNames(
          "inline-flex h-9 min-w-[9.75rem] cursor-pointer items-center justify-between gap-2.5 rounded-md3-sm border px-3 text-sm leading-5 font-medium transition-[background-color,border-color,color,box-shadow] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
          isOpen
            ? "border-primary bg-secondary-container text-on-secondary-container shadow-elevation-1"
            : "border-outline-variant bg-surface-container text-on-surface hover:border-outline hover:bg-[color-mix(in_srgb,var(--md-sys-color-on-surface)_8%,var(--md-sys-color-surface-container))] active:bg-[color-mix(in_srgb,var(--md-sys-color-on-surface)_12%,var(--md-sys-color-surface-container))]",
        )}
      >
        <span className="flex min-w-0 items-center gap-2">
          {icon && (
            <span
              aria-hidden="true"
              className={joinClassNames(
                "flex shrink-0 items-center transition-colors duration-150",
                isOpen ? "text-primary" : "text-on-surface-variant",
              )}
            >
              {icon}
            </span>
          )}
          <span className="truncate">{selectedOption?.label}</span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={joinClassNames(
            "h-4 w-4 shrink-0 transition-[transform,color] duration-150",
            isOpen ? "rotate-180 text-primary" : "text-on-surface-variant",
          )}
        />
      </button>

      {isOpen && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={label}
          onMouseDown={(event) => event.preventDefault()}
          onMouseLeave={() => setHighlightedIndex(-1)}
          className="md3-menu-panel absolute top-full right-0 z-20 mt-1.5 flex w-full min-w-[11rem] flex-col gap-0.5 rounded-md3-md border border-outline-variant bg-surface-container-high p-1.5 shadow-elevation-2"
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;
            const isHighlighted = index === highlightedIndex;

            return (
              <li
                key={option.value}
                id={getOptionId(index)}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlightedIndex(index)}
                onClick={() => selectOption(option.value)}
                className={joinClassNames(
                  "flex min-h-9 cursor-pointer items-center justify-between gap-3 rounded-md3-sm px-3 py-1.5 text-sm leading-5 transition-colors duration-100 select-none",
                  isSelected
                    ? isHighlighted
                      ? "bg-[color-mix(in_srgb,var(--md-sys-color-on-primary-container)_8%,var(--md-sys-color-primary-container))] font-medium text-on-primary-container"
                      : "bg-primary-container font-medium text-on-primary-container"
                    : isHighlighted
                      ? "bg-[color-mix(in_srgb,var(--md-sys-color-on-surface)_8%,transparent)] font-normal text-on-surface active:bg-[color-mix(in_srgb,var(--md-sys-color-on-surface)_12%,transparent)]"
                      : "font-normal text-on-surface active:bg-[color-mix(in_srgb,var(--md-sys-color-on-surface)_12%,transparent)]",
                )}
              >
                <span className="truncate">{option.label}</span>
                {isSelected && (
                  <Check aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
