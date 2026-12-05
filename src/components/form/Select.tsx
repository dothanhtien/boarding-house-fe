import React from "react";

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
  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange(e.target.value);
  };

  return (
    <select
      id={id}
      className={`shadow-theme-xs h-11 w-full appearance-none rounded-lg border ${disabled ? "cursor-not-allowed border-gray-300 bg-gray-50 dark:border-gray-700 dark:bg-gray-800" : error ? "border-red-500 dark:border-red-500 dark:bg-gray-900" : "focus:border-brand-300 focus:ring-brand-500/10 dark:focus:border-brand-800 border-gray-300 dark:border-gray-700 dark:bg-gray-900"} px-4 py-2.5 pr-11 text-sm placeholder:text-gray-400 focus:ring-3 focus:outline-hidden dark:placeholder:text-white/30 ${
        disabled
          ? "text-gray-500 dark:text-gray-400"
          : value
            ? "text-gray-800 dark:text-white/90"
            : "text-gray-400 dark:text-gray-400"
      } ${className}`}
      value={value}
      disabled={disabled}
      onChange={handleChange}
    >
      <option
        value=""
        className="text-gray-700 dark:bg-gray-900 dark:text-gray-400"
      >
        {placeholder}
      </option>
      {options.map((option) => (
        <option
          key={option.value}
          value={option.value}
          className="text-gray-700 dark:bg-gray-900 dark:text-gray-400"
        >
          {option.label}
        </option>
      ))}
    </select>
  );
};
