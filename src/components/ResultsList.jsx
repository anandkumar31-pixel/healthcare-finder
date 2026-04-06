import { useState } from 'react';
import ProviderCard from './ProviderCard';
import AuthModal from './AuthModal';
import styles from './ResultsList.module.css';

export default function ResultsList({
  providers, filter, loading, searched, selected, onSelect,
  emptyIcon = '🏥',
  emptyPrompt = 'Enter a ZIP code or use GPS to find providers near you.',
  emptyNoResults = 'No providers found. Try a different filter or larger radius.',
  loadingLabel = 'Searching nearby providers…',
}) {
  const [showAuth, setShowAuth] = useState(false);

  const filtered =
    filter === 'All'
      ? providers
      : providers.filter((p) =>
          p.specialty.toLowerCase().includes(filter.toLowerCase())
        );

  if (loading) {
    return (
      <div className={styles.center}>
        <div className={styles.spinner} />
        <p>{loadingLabel}</p>
      </div>
    );
  }

  if (!searched) {
    return (
      <div className={styles.center}>
        <span className={styles.icon}>{emptyIcon}</span>
        <p>{emptyPrompt}</p>
      </div>
    );
  }

  if (filtered.length === 0) {
    return (
      <div className={styles.center}>
        <span className={styles.icon}>🔍</span>
        <p>{emptyNoResults}</p>
      </div>
    );
  }

  return (
    <>
      <div className={styles.list}>
        <div className={styles.count}>
          {filtered.length} provider{filtered.length !== 1 ? 's' : ''} found
        </div>
        {filtered.map((p) => (
          <ProviderCard
            key={p.id}
            provider={p}
            selected={selected?.id === p.id}
            onClick={() => onSelect(p)}
            onLoginPrompt={() => setShowAuth(true)}
          />
        ))}
      </div>
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </>
  );
}
