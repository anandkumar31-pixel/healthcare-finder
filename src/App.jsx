import { useState, useCallback } from 'react';
import Header from './components/Header';
import SearchBar from './components/SearchBar';
import ResultsList from './components/ResultsList';
import Map from './components/Map';
import FavouritesPanel from './components/FavouritesPanel';
import SupplementsPage from './components/SupplementsPage';
import WellbeingPage from './components/WellbeingPage';
import { useProviderSearch } from './hooks/useProviderSearch';
import { useAuth } from './context/AuthContext';
import styles from './App.module.css';

export default function App() {
  const [page, setPage] = useState('finder');
  const [zip, setZip] = useState('');
  const [radius, setRadius] = useState(5000);
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [showFavourites, setShowFavourites] = useState(false);

  const { user } = useAuth();
  const { providers, loading, error, searched, center, searchByZip, searchByGPS } =
    useProviderSearch();

  const handleSearch = useCallback(() => {
    setSelected(null);
    searchByZip(zip, radius);
  }, [zip, radius, searchByZip]);

  const handleGPS = useCallback(() => {
    setSelected(null);
    setZip('');
    searchByGPS(radius);
  }, [radius, searchByGPS]);

  const handleSelect = useCallback((provider) => {
    setSelected((prev) => (prev?.id === provider.id ? null : provider));
    setShowFavourites(false);
  }, []);

  const handleFavouritesClick = () => {
    if (user) setShowFavourites((v) => !v);
  };

  const handlePageChange = (p) => {
    setPage(p);
    setShowFavourites(false);
  };

  return (
    <div className={styles.app}>
      <Header
        page={page}
        onPageChange={handlePageChange}
        onFavouritesClick={handleFavouritesClick}
        favouritesOpen={showFavourites}
      />

      {page === 'finder' ? (
        <div className={styles.main}>
          <aside className={styles.sidebar}>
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
            />
            <ResultsList
              providers={providers}
              filter={filter}
              loading={loading}
              searched={searched}
              selected={selected}
              onSelect={handleSelect}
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
            {showFavourites && (
              <FavouritesPanel
                onSelectProvider={handleSelect}
                onClose={() => setShowFavourites(false)}
              />
            )}
          </div>
        </div>
      ) : page === 'supplements' ? (
        <div className={styles.supplementsArea}>
          <SupplementsPage />
        </div>
      ) : (
        <div className={styles.supplementsArea}>
          <WellbeingPage />
        </div>
      )}
    </div>
  );
}
