import { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { formatINR } from '../../utils/format';

/**
 * Interactive Budget Histogram Slider (directly inspired by Reference Image 5)
 */
const BAR_HEIGHTS = [12, 22, 35, 62, 88, 95, 78, 60, 52, 68, 45, 30, 22, 16, 10];

export const BudgetHistogramSlider = ({ value, onChange, min = 80, max = 400, step = 10 }) => {
  const [open, setOpen] = useState(false);
  const ratio = (value - min) / (max - min);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all ${
          open
            ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
            : 'border-[#E7DDD4] bg-white text-ink hover:border-emerald-400'
        }`}
      >
        <SlidersHorizontal className="h-3.5 w-3.5 text-emerald-600" />
        <span>Under {formatINR(value)}/person</span>
      </button>

      {open && (
        <div className="absolute left-0 top-12 z-30 w-72 rounded-3xl border border-[#F1EAE4] bg-white p-5 shadow-2xl">
          <p className="text-sm font-bold text-ink">Cost per person</p>
          <p className="text-xs font-medium text-emerald-600">Under {formatINR(value)}</p>

          {/* Mini dish-price distribution histogram */}
          <div className="mt-4 flex h-14 items-end gap-1 px-1">
            {BAR_HEIGHTS.map((h, i) => {
              const barPos = i / (BAR_HEIGHTS.length - 1);
              const active = barPos <= ratio;
              return (
                <div
                  key={i}
                  className={`flex-1 rounded-t-md transition-colors ${
                    active ? 'bg-emerald-500/80' : 'bg-[#EDE4DC]'
                  }`}
                  style={{ height: `${h}%` }}
                />
              );
            })}
          </div>

          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            className="budget-slider mt-1 w-full"
          />
          <div className="mt-1 flex justify-between text-[11px] font-medium text-muted">
            <span>{formatINR(min)}</span>
            <span>{formatINR(max)}</span>
          </div>

          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mt-4 w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition-colors"
          >
            Apply Budget
          </button>
        </div>
      )}
    </div>
  );
};
