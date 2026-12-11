import { useEffect, useState } from 'react';
import { Globe } from 'lucide-react';

interface ResilientImageProps {
  src?: string;
  alt: string;
  fallbackLabel: string;
  className?: string;
}

export function ResilientImage({ src, alt, fallbackLabel, className = '' }: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 text-slate-200 p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Globe className="w-8 h-8 text-blue-400 mb-2" />
        <span className="text-xs font-medium tracking-wide text-slate-300 text-center">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
