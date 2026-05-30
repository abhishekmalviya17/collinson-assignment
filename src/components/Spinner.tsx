import { Loader2 } from 'lucide-react';
import styles from './shared.module.css';

interface SpinnerProps {
  /** Accessible label announced to screen readers. */
  label?: string;
}

/** Small inline loading spinner with an accessible status role. */
export function Spinner({ label = 'Loading' }: SpinnerProps) {
  return (
    <span role="status" aria-label={label} className={styles.spinnerWrap}>
      <Loader2 className={styles.spinner} aria-hidden="true" />
    </span>
  );
}
