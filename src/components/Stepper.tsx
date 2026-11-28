import { Minus, Plus } from "lucide-react";

import { useLanguage } from "@/context/LanguageContext";

type Props = {
  value: number;
  onIncrement: () => void;
  onDecrement: () => void;
  disabledIncrement?: boolean | undefined;
  disabled?: boolean | undefined;
};

export function Stepper({ value, onIncrement, onDecrement, disabledIncrement, disabled }: Props) {
  const { isArabic } = useLanguage();

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        aria-label={isArabic ? "أزيلي كوكيز" : "Remove one cookie"}
        onClick={onDecrement}
        disabled={disabled || value === 0}
        className="flex size-9 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Minus className="size-4" />
      </button>
      <span className="w-6 text-center font-display text-base font-semibold tabular-nums">
        {value}
      </span>
      <button
        type="button"
        aria-label={isArabic ? "أضيفي كوكيز" : "Add one cookie"}
        onClick={onIncrement}
        disabled={disabled || disabledIncrement}
        className="flex size-9 items-center justify-center rounded-full bg-accent text-accent-foreground transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}
