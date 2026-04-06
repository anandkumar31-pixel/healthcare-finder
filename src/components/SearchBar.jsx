import styles from './SearchBar.module.css';

const DEFAULT_SPECIALTIES = [
  'All', 'Hospital', 'Clinic', 'Primary Care',
  'Dentist', 'Pharmacy', 'Mental Health', 'Urgent Care',
];

const RADIUS_OPTIONS = [
  { label: '2 km (~1 mi)', value: 2000 },
  { label: '5 km (~3 mi)', value: 5000 },
  { label: '10 km (~6 mi)', value: 10000 },
  { label: '25 km (~15 mi)', value: 25000 },
];

export default function SearchBar({
  zip, onZipChange,
  radius, onRadiusChange,
  filter, onFilterChange,
  onSearch, onGPS,
  error,
  specialties,
}) {
  const SPECIALTIES = specialties || DEFAULT_SPECIALTIES;
  return (
    <div className={styles.container}>
      <div className={styles.inputRow}>
        <input
          className={styles.zipInput}
          type="text"
          placeholder="ZIP code…"
          value={zip}
          maxLength={5}
          onChange={(e) => onZipChange(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && onSearch()}
        />
        <button className={`${styles.btn} ${styles.ghost}`} onClick={onGPS}>
          GPS
        </button>
        <button className={styles.btn} onClick={onSearch}>
          Search
        </button>
      </div>

      <div className={styles.radiusRow}>
        <span className={styles.radiusLabel}>Radius:</span>
        <select
          className={styles.radiusSelect}
          value={radius}
          onChange={(e) => onRadiusChange(Number(e.target.value))}
        >
          {RADIUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      <div className={styles.chips}>
        {SPECIALTIES.map((s) => (
          <button
            key={s}
            className={`${styles.chip}${filter === s ? ` ${styles.on}` : ''}`}
            onClick={() => onFilterChange(s)}
          >
            {s}
          </button>
        ))}
      </div>

      {error && <div className={styles.error}>{error}</div>}
    </div>
  );
}
