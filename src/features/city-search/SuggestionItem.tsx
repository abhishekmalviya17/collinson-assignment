import { Clock, MapPin } from 'lucide-react';
import type { City } from '@/types';
import styles from './CitySearch.module.css';

interface SuggestionItemProps {
  city: City;
  isActive: boolean;
  id: string;
  onSelect: (city: City) => void;
  /** Render the "recent" clock icon instead of a location pin. */
  isRecent?: boolean;
}

/** A single city option within the autocomplete listbox. */
export function SuggestionItem({
  city,
  isActive,
  id,
  onSelect,
  isRecent = false,
}: SuggestionItemProps) {
  const Icon = isRecent ? Clock : MapPin;

  return (
    <li
      id={id}
      role="option"
      aria-selected={isActive}
      className={`${styles.option} ${isActive ? styles.optionActive : ''}`}
      // onMouseDown (not onClick) so selection fires before the input blurs.
      onMouseDown={(e) => {
        e.preventDefault();
        onSelect(city);
      }}
    >
      <Icon className={styles.optionPin} aria-hidden="true" />
      <span className={styles.optionText}>
        <span className={styles.optionName}>{city.name}</span>
        <span className={styles.optionMeta}>
          {[city.admin1, city.country].filter(Boolean).join(', ')}
        </span>
      </span>
    </li>
  );
}
