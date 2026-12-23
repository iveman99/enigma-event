"use client";

import { normalizePhoneNumber } from "@/lib/phone";

interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
  autoComplete?: string;
  placeholder?: string;
  className?: string;
  "aria-label"?: string;
}

const defaultWrapperClass =
  "flex w-full min-h-[44px] items-center rounded-xl border border-white/15 bg-[#0c1628]/90 pr-3.5 text-base sm:text-sm text-white transition focus-within:border-cyan-300 focus-within:ring-2 focus-within:ring-cyan-300/15 has-[:disabled]:opacity-50";

/**
 * Luma-style phone input that displays an `IN +91` prefix by default so Indian
 * students can just enter their 10-digit number while still accepting `+` country codes.
 */
export default function PhoneInput({
  value,
  onChange,
  required,
  disabled,
  autoComplete = "tel",
  placeholder = "98765 43210",
  className = defaultWrapperClass,
  "aria-label": ariaLabel,
}: PhoneInputProps) {
  const isInternational =
    value.startsWith("+") &&
    !value.startsWith("+91") &&
    value !== "+" &&
    value !== "+9";

  const displayValue = isInternational ? value : value.replace(/^\+91[\s-]?/, "");

  const handleChange = (raw: string) => {
    if (raw.startsWith("+")) {
      if (/^\+91[\s-]?/.test(raw)) {
        onChange(raw.replace(/^\+91[\s-]?/, ""));
        return;
      }
      onChange(raw);
      return;
    }
    onChange(raw);
  };

  const handleBlur = () => {
    if (!value.trim()) return;
    const normalized = normalizePhoneNumber(value);
    if (/^\+[1-9]\d{7,14}$/.test(normalized) && normalized !== value) {
      onChange(normalized);
    }
  };

  return (
    <div className={className}>
      {!isInternational && (
        <span
          aria-hidden="true"
          className="flex h-full shrink-0 select-none items-center gap-1.5 border-r border-white/10 px-3 py-2 text-xs font-medium text-slate-300"
        >
          <span className="rounded bg-white/10 px-1 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-cyan-200">
            IN
          </span>
          <span className="font-mono text-slate-200">+91</span>
        </span>
      )}
      <input
        type="tel"
        inputMode="tel"
        autoComplete={autoComplete}
        aria-label={ariaLabel}
        required={required}
        disabled={disabled}
        maxLength={24}
        placeholder={placeholder}
        value={displayValue}
        onChange={(e) => handleChange(e.target.value)}
        onBlur={handleBlur}
        className={`min-w-0 flex-1 bg-transparent py-2.5 text-base sm:text-sm text-white placeholder:text-slate-500 outline-none ${
          isInternational ? "px-3.5" : "pl-3"
        }`}
      />
    </div>
  );
}
