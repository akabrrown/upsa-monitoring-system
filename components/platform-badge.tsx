import { PLATFORM_CONFIG } from '@/lib/constants';
import type { Platform } from '@/types';

export function PlatformBadge({ platform }: { platform: Platform | string }) {
  const config = PLATFORM_CONFIG[platform as Platform];
  
  if (!config) {
    return (
      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
        {platform}
      </span>
    );
  }

  return (
    <span 
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border border-transparent shadow-sm"
      style={{ 
        backgroundColor: config.bgColor, 
        color: config.textColor,
        borderColor: `${config.color}20` // 20% opacity border
      }}
    >
      <span>{config.icon}</span>
      <span>{config.label}</span>
    </span>
  );
}
