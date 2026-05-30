import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { Search } from 'lucide-react';
import { useCitySearch } from '@/hooks/useCitySearch';
import { Spinner } from '@/components/Spinner';
import type { City } from '@/types';
import { SuggestionItem } from './SuggestionItem';
import styles from './CitySearch.module.css';

interface CitySearchProps {
  onSelect: (city: City) => void;
  /** Recently selected cities shown when the input is empty/focused. */
  recent?: City[];
}

/**
 * Accessible city autocomplete implementing the ARIA combobox pattern.
 * Keyboard: ↑/↓ to move, Enter to select, Escape to close.
 * Shows recent searches when focused with an empty query.
 */
export function CitySearch({ onSelect, recent = [] }: CitySearchProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const { cities, isLoading, isError, isEmpty, activeQuery } =
    useCitySearch(query);

  const listboxId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  const hasQuery = activeQuery.length >= 2;
  // Fall back to recent cities when there's no active query.
  const showingRecent = !hasQuery && recent.length > 0;
  const options: City[] = hasQuery ? cities : recent;
  const showList = isOpen && (hasQuery || showingRecent);
  const optionId = (i: number) => `${listboxId}-option-${i}`;

  const choose = (city: City) => {
    onSelect(city);
    setQuery(city.name);
    setIsOpen(false);
    setActiveIndex(-1);
    inputRef.current?.blur();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!showList || options.length === 0) {
      if (e.key === 'ArrowDown' && options.length > 0) setIsOpen(true);
      return;
    }
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActiveIndex((i) => (i + 1) % options.length);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveIndex((i) => (i <= 0 ? options.length - 1 : i - 1));
        break;
      case 'Enter':
        if (activeIndex >= 0 && options[activeIndex]) {
          e.preventDefault();
          choose(options[activeIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setActiveIndex(-1);
        break;
    }
  };

  return (
    <div className={styles.container}>
      <label htmlFor={`${listboxId}-input`} className={styles.label}>
        Search for a city
      </label>

      <div className={styles.inputWrap}>
        <Search className={styles.searchIcon} aria-hidden="true" />
        <input
          id={`${listboxId}-input`}
          ref={inputRef}
          type="text"
          className={styles.input}
          placeholder="e.g. London, Tokyo, Aspen…"
          value={query}
          autoComplete="off"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={
            activeIndex >= 0 ? optionId(activeIndex) : undefined
          }
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => setIsOpen(true)}
          onBlur={() => setIsOpen(false)}
          onKeyDown={onKeyDown}
        />
        {isLoading && (
          <span className={styles.inputSpinner}>
            <Spinner label="Searching cities" />
          </span>
        )}
      </div>

      {showList && (
        <ul id={listboxId} role="listbox" className={styles.listbox}>
          {showingRecent && (
            <li className={styles.groupLabel} aria-hidden="true">
              Recent searches
            </li>
          )}
          {isError && (
            <li className={styles.message} role="alert">
              Couldn’t load cities. Please try again.
            </li>
          )}
          {hasQuery && isEmpty && (
            <li className={styles.message}>No cities match “{activeQuery}”.</li>
          )}
          {options.map((city, i) => (
            <SuggestionItem
              key={city.id}
              id={optionId(i)}
              city={city}
              isActive={i === activeIndex}
              onSelect={choose}
              isRecent={showingRecent}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
