import { AlertTriangle, RotateCw } from 'lucide-react';
import styles from './shared.module.css';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

/** Inline error display with an optional retry action. */
export function ErrorState({
  title = 'Something went wrong',
  message = 'Please try again in a moment.',
  onRetry,
}: ErrorStateProps) {
  return (
    <div className={styles.state} role="alert">
      <AlertTriangle className={styles.stateIcon} strokeWidth={1.5} aria-hidden="true" />
      <p className={styles.stateTitle}>{title}</p>
      <p className={styles.stateMessage}>{message}</p>
      {onRetry && (
        <button type="button" className={styles.retryButton} onClick={onRetry}>
          <RotateCw className={styles.retryIcon} aria-hidden="true" />
          Try again
        </button>
      )}
    </div>
  );
}
