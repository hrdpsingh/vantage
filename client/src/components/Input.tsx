import type React from "react";

interface Properties {
  placeholder: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export function Input({ placeholder, value, onChange }: Properties) {
  return (
    <input
      placeholder={placeholder}
      className="border border-gray-800 bg-gray-950 rounded-l-md py-1 px-3 w-36 sm:w-56 outline-none text-gray-300"
      value={value}
      onChange={onChange}
    />
  );
}
