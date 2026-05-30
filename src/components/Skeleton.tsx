import type { CSSProperties } from 'react';
import styles from './shared.module.css';

interface SkeletonProps {
  width?: string;
  height?: string;
  radius?: string;
  className?: string;
}

/** Shimmer placeholder block for loading UI. Decorative (aria-hidden). */
export function Skeleton({
  width = '100%',
  height = '1rem',
  radius,
  className,
}: SkeletonProps) {
  const style: CSSProperties = { width, height };
  if (radius) style.borderRadius = radius;

  return (
    <span
      className={[styles.skeleton, className].filter(Boolean).join(' ')}
      style={style}
      aria-hidden="true"
    />
  );
}
