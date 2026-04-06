import { useState, useCallback } from 'react';
import SearchBar from './SearchBar';
import ResultsList from './ResultsList';
import Map from './Map';
import { useWellbeingSearch } from '../hooks/useWellbeingSearch';
import styles from './WellbeingPage.module.css';

const WELLBEING_SPECIALTIES = [
  'All',
  'Gym / Fitness',
  'Yoga & Pilates',
  'Massage & Spa',
  'Swimming',
  'Sauna',
  'Wellness / Beauty',
  'Sports Centre',
];

export default function WellbeingPage() {
  const [zip, setZip] = useState('');
  const [radius, setRadius] = useState(5000);
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState(null);

  const { providers, loading, error, searched, center, searchByZip, searchByGPS } =
    useWellbeingSearch();

  const handleSearch = useCallback(() => {
    setSelected(null);
    searchByZip(zip, radius);
  }, [zip, radius, searchByZip]);

  const handleGPS = useCallback(() => {
    setSelected(null);
    setZip('');
    searchByGPS(radius);
  }, [radius, searchByGPS]);

  const handleSelect = useCallback((place) => {
    setSelected((prev) => (prev?.id === place.id ? null : place));
  }, []);

  return (
    <div className={styles.page}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <span className={styles.sidebarIcon}>🧘</span>
          <div>
            <h2 className={styles.sidebarTitle}>Wellbeing Finder</h2>
            <p className={styles.sidebarSub}>Discover spas, gyms, yoga studios & more near you</p>
          </div>
        </div>
        <SearchBar
          zip={zip}
          onZipChange={setZip}
          radius={radius}
          onRadiusChange={setRadius}
          filter={filter}
          onFilterChange={setFilter}
          onSearch={handleSearch}
          onGPS={handleGPS}
          error={error}
          specialties={WELLBEING_SPECIALTIES}
        />
        <ResultsList
          providers={providers}
          filter={filter}
          loading={loading}
          searched={searched}
          selected={selected}
          onSelect={handleSelect}
          emptyIcon="🧘"
          emptyPrompt="Enter a ZIP code or use GPS to find wellbeing places near you."
          emptyNoResults="No places found. Try a different filter or larger radius."
          loadingLabel="Searching nearby wellbeing places…"
        />
      </aside>

      <div className={styles.mapArea}>
        <Map
          providers={providers}
          filter={filter}
          center={center}
          selected={selected}
          onSelect={handleSelect}
        />
      </div>
    </div>
  );
}
