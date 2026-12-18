import type { ReactNode } from "react";

import { joinClassNames } from "../utilities/classNames";

interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  placeholder?: string;
  icon?: ReactNode;
  onChange: (value: string) => void;
}

export default function TextField({
  id,
  label,
  value,
  placeholder,
  icon,
  onChange,
}: TextFieldProps) {
  return (
    <div className="group flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-xs leading-4 font-medium tracking-[0.03em] text-on-surface-variant transition-colors duration-150 group-focus-within:text-primary"
      >
        {label}
      </label>
      <div className="relative flex items-center">
        {icon && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 flex items-center text-on-surface-variant transition-colors duration-150 group-focus-within:text-primary"
          >
            {icon}
          </span>
        )}
        <input
          id={id}
          type="text"
          placeholder={placeholder}
          autoComplete="off"
          value={value}
          onChange={(event) => {
            onChange(event.target.value);
          }}
          className={joinClassNames(
            "h-14 w-full rounded-md3-xs border border-outline bg-surface-container-lowest text-base leading-6 text-on-surface caret-primary transition-[border-color,outline-color,background-color] duration-150 placeholder:text-on-surface-variant/60 hover:border-on-surface focus:border-primary focus:outline-2 focus:-outline-offset-2 focus:outline-primary",
            icon ? "pr-4 pl-11" : "px-4",
          )}
        />
      </div>
    </div>
  );
}
