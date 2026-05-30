import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
  type LucideIcon,
} from 'lucide-react';
import { isClearSky, isRainy, isSnowy } from './weatherCodes';

/** Pick a representative lucide icon for a WMO weather code. */
export function getWeatherIcon(code: number, isDay = true): LucideIcon {
  if (code === 0) return isDay ? Sun : Moon;
  if (code === 1 || code === 2) return isDay ? CloudSun : Cloud;
  if (code === 3) return Cloud;
  if (code === 45 || code === 48) return CloudFog;
  if (isSnowy(code)) return CloudSnow;
  if (code >= 95) return CloudLightning;
  if (code >= 51 && code <= 57) return CloudDrizzle;
  if (isRainy(code)) return CloudRain;
  if (isClearSky(code)) return isDay ? Sun : Moon;
  return Cloud;
}
