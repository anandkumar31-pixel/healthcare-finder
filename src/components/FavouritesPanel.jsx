import { useAuth } from '../context/AuthContext';
import styles from './FavouritesPanel.module.css';

export default function FavouritesPanel({ onSelectProvider, onClose }) {
  const { getFavourites, toggleFavourite } = useAuth();
  const favs = getFavourites();

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <span className={styles.title}>Saved Providers</span>
        <button className={styles.closeBtn} onClick={onClose}>✕</button>
      </div>

      {favs.length === 0 ? (
        <div className={styles.empty}>
          <span className={styles.icon}>♡</span>
          <p>No saved providers yet.</p>
          <p>Click the heart icon on any provider to save it here.</p>
        </div>
      ) : (
        <div className={styles.list}>
          {[...favs].sort((a, b) => b.savedAt - a.savedAt).map((p) => (
            <div key={p.id} className={styles.card}>
              <div className={styles.cardMain} onClick={() => { onSelectProvider(p); onClose(); }}>
                <div className={styles.name}>{p.name}</div>
                <div className={styles.specialty}>{p.specialty}</div>
                <div className={styles.address}>{p.address}</div>
                {p.phone && <div className={styles.phone}>{p.phone}</div>}
              </div>
              <button
                className={styles.removeBtn}
                onClick={() => toggleFavourite(p)}
                title="Remove from saved"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
