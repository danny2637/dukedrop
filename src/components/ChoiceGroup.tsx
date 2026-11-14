import { useId, type ReactNode } from 'react';

interface Option<T extends string> {
  value: T;
  label: ReactNode;
  description?: ReactNode;
}

/**
 * Accessible single-choice group built on native radio inputs (keyboard arrows + screen-reader
 * "radio button, 1 of 3, selected" for free), styled as pills or cards.
 */
export function ChoiceGroup<T extends string>({
  legend,
  hideLegend,
  options,
  value,
  onChange,
  variant = 'pills',
  columns = 3,
}: {
  legend: string;
  hideLegend?: boolean;
  options: Option<T>[];
  value: T;
  onChange: (v: T) => void;
  variant?: 'pills' | 'cards';
  columns?: number;
}) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className={hideLegend ? 'sr-only' : 'label'}>{legend}</legend>
      <div className={variant === 'cards' ? 'space-y-3' : 'grid gap-2'} style={variant === 'pills' ? { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` } : undefined}>
        {options.map((o) => {
          const checked = value === o.value;
          return (
            <label key={o.value} className="relative block cursor-pointer">
              <input type="radio" name={name} value={o.value} checked={checked} onChange={() => onChange(o.value)} className="peer sr-only" />
              {variant === 'pills' ? (
                <span
                  className={`flex min-h-[44px] items-center justify-center rounded-2xl border px-2 text-center font-extrabold transition peer-focus-visible:ring-2 peer-focus-visible:ring-primary/50 ${
                    checked ? 'border-primary bg-primary text-onprimary' : 'border-line bg-surface text-ink'
                  }`}
                >
                  {o.label}
                </span>
              ) : (
                <span className={`card flex w-full items-center gap-4 p-4 text-left transition peer-focus-visible:ring-2 peer-focus-visible:ring-primary/50 ${checked ? 'ring-2 ring-primary' : ''}`}>
                  <span className="flex-1">{o.label}{o.description && <span className="block text-sm text-muted">{o.description}</span>}</span>
                  <span aria-hidden className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-xs ${checked ? 'border-primary bg-primary text-onprimary' : 'border-line'}`}>
                    {checked && '✓'}
                  </span>
                </span>
              )}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
