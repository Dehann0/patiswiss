"use client";

interface StatusToggleProps {
  active: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}

export function StatusToggle({ active, disabled, onChange }: StatusToggleProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onChange(!active)}
      className={`relative h-7 w-12 rounded-full transition ${
        active ? "bg-[#4c7a70]" : "bg-neutral-300"
      } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
      aria-label={active ? "Urun aktif" : "Urun pasif"}
    >
      <span
        className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition ${
          active ? "left-5" : "left-0.5"
        }`}
      />
    </button>
  );
}
