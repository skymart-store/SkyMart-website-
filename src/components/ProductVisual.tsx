import { useState } from 'react';
import { Package } from 'lucide-react';

interface ProductVisualProps {
  imageUrl: string;
  alt: string;
  className?: string;
}

export function ProductVisual({ imageUrl, alt, className = '' }: ProductVisualProps) {
  const [failed, setFailed] = useState(false);

  if (imageUrl.startsWith('svg:jamdani-stole')) {
    return (
      <div
        className={`relative flex items-center justify-center bg-[#EFECE4] overflow-hidden ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg viewBox="0 0 400 300" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="300" fill="#EFECE4" />
          <rect x="48" y="34" width="304" height="232" rx="6" fill="#FAF8F3" stroke="#D6D1C4" strokeWidth="1.5" />
          <rect x="72" y="54" width="256" height="192" fill="#9A4834" fillOpacity="0.12" />
          <g stroke="#9A4834" strokeWidth="1.5" fill="none" opacity="0.82">
            <path d="M90 88 L112 72 L134 88 L112 104 Z" />
            <path d="M178 88 L200 72 L222 88 L200 104 Z" />
            <path d="M266 88 L288 72 L310 88 L288 104 Z" />
            <path d="M90 150 L112 134 L134 150 L112 166 Z" />
            <path d="M178 150 L200 134 L222 150 L200 166 Z" fill="#9A4834" fillOpacity="0.18" />
            <path d="M266 150 L288 134 L310 150 L288 166 Z" />
            <path d="M90 212 L112 196 L134 212 L112 228 Z" />
            <path d="M178 212 L200 196 L222 212 L200 228 Z" />
            <path d="M266 212 L288 196 L310 212 L288 228 Z" />
          </g>
          <line x1="72" y1="62" x2="328" y2="62" stroke="#18181B" strokeOpacity="0.2" strokeDasharray="4 4" />
          <line x1="72" y1="238" x2="328" y2="238" stroke="#18181B" strokeOpacity="0.2" strokeDasharray="4 4" />
          <g stroke="#B8A992" strokeWidth="1.4">
            <line x1="84" y1="246" x2="84" y2="262" />
            <line x1="104" y1="246" x2="104" y2="262" />
            <line x1="124" y1="246" x2="124" y2="262" />
            <line x1="144" y1="246" x2="144" y2="262" />
            <line x1="164" y1="246" x2="164" y2="262" />
            <line x1="184" y1="246" x2="184" y2="262" />
            <line x1="204" y1="246" x2="204" y2="262" />
            <line x1="224" y1="246" x2="224" y2="262" />
            <line x1="244" y1="246" x2="244" y2="262" />
            <line x1="264" y1="246" x2="264" y2="262" />
            <line x1="284" y1="246" x2="284" y2="262" />
            <line x1="304" y1="246" x2="304" y2="262" />
          </g>
        </svg>
      </div>
    );
  }

  if (failed || !imageUrl) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-[#F1EFEA] text-zinc-500 p-4 text-center ${className}`}
      >
        <Package className="w-7 h-7 stroke-[1.5]" />
        <span className="text-xs font-medium line-clamp-2 max-w-[180px]">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
