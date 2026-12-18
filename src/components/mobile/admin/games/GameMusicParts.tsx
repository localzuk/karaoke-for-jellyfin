"use client";

import { ChevronRightIcon } from "@heroicons/react/24/outline";

/** A checkbox with a name, and a line of detail under it. */
export function Tick({
  name,
  detail,
  checked,
  disabled,
  onChange,
}: {
  name: string;
  detail?: string;
  checked: boolean;
  disabled: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-w-0 flex-1 items-center gap-3 py-2">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={event => onChange(event.target.checked)}
        className="h-5 w-5 shrink-0 accent-purple-600"
      />
      <span className={`min-w-0 ${disabled ? "opacity-50" : ""}`}>
        <span className="block truncate text-sm text-gray-900">{name}</span>
        {detail && (
          <span className="block truncate text-xs text-gray-500">{detail}</span>
        )}
      </span>
    </label>
  );
}

/** The arrow that shows or hides what is inside an artist or album. */
export function Opener({
  open,
  onClick,
}: {
  open: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={open ? "Hide" : "Show"}
      aria-expanded={open}
      className="shrink-0 rounded p-2 text-gray-500"
    >
      <ChevronRightIcon
        className={`h-4 w-4 transition-transform ${open ? "rotate-90" : ""}`}
      />
    </button>
  );
}
