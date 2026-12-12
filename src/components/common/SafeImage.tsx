import { useState } from 'react';
import { BarChart3 } from 'lucide-react';

interface SafeImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'lazy' | 'eager';
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  loading = 'lazy',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 dark:from-[#111C2E] dark:to-[#0B1220] text-slate-500 dark:text-slate-400 p-6 text-center ${className}`}
      >
        <BarChart3 className="w-8 h-8 text-[#14B8A6] mb-2 opacity-80" aria-hidden="true" />
        {fallbackTitle && (
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300 line-clamp-2 max-w-[200px]">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
