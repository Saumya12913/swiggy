export const VegNonVegIcon = ({ isVeg = true, size = 'sm' }) => {
  const dims = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  const dot = size === 'sm' ? 'h-1.5 w-1.5' : 'h-2 w-2';
  const border = isVeg ? 'border-emerald-600' : 'border-red-600';
  const fill = isVeg ? 'bg-emerald-600' : 'bg-red-600';

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-[3px] border-[1.5px] ${dims} ${border}`}
      title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      aria-label={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
    >
      <span className={`rounded-full ${dot} ${fill}`} />
    </span>
  );
};
