import type { LucideIcon } from 'lucide-react';
import { Search } from 'lucide-react';
import styles from './shared.module.css';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  message?: string;
}

/** Neutral placeholder for "no results" / "nothing yet" situations. */
export function EmptyState({ icon: Icon = Search, title, message }: EmptyStateProps) {
  return (
    <div className={styles.state}>
      <Icon className={styles.stateIcon} strokeWidth={1.5} aria-hidden="true" />
      <p className={styles.stateTitle}>{title}</p>
      {message && <p className={styles.stateMessage}>{message}</p>}
    </div>
  );
}
