import { useState } from 'react';
import { Utensils } from 'lucide-react';
import { assetUrl } from '../../utils/assetUrl';

export const FoodImage = ({ src, alt, className = '', fallbackLabel }) => {
  const [failed, setFailed] = useState(false);
  const resolved = assetUrl(src);

  if (!resolved || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-brand-50 to-orange-100 text-brand-500 ${className}`}
      >
        <Utensils className="h-7 w-7 opacity-80" />
        {fallbackLabel && (
          <span className="mt-1 px-2 text-center text-[11px] font-medium text-brand-700 line-clamp-1">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt || 'Dish'}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
};
