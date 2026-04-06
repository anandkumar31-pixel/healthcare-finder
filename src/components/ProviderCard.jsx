import { useAuth } from '../context/AuthContext';
import styles from './ProviderCard.module.css';

export default function ProviderCard({ provider, selected, onClick, onLoginPrompt }) {
  const { user, isFavourite, toggleFavourite } = useAuth();
  const { name, specialty, address, phone, website, dist } = provider;
  const fav = isFavourite(provider.id);

  const handleHeart = (e) => {
    e.stopPropagation();
    if (!user) { onLoginPrompt?.(); return; }
    toggleFavourite(provider);
  };

  return (
    <div
      className={`${styles.card}${selected ? ` ${styles.selected}` : ''}`}
      onClick={onClick}
    >
      <div className={styles.top}>
        <div className={styles.name}>{name}</div>
        <div className={styles.actions}>
          <button
            className={`${styles.heart}${fav ? ` ${styles.hearted}` : ''}`}
            onClick={handleHeart}
            title={fav ? 'Remove from saved' : 'Save provider'}
          >
            {fav ? '♥' : '♡'}
          </button>
          <span className={styles.dist}>{dist.toFixed(1)} mi</span>
        </div>
      </div>
      <div className={styles.specialty}>{specialty}</div>
      <div className={styles.address}>{address}</div>
      {phone && <div className={styles.meta}>{phone}</div>}
      {website && (
        <a
          className={styles.website}
          href={website.startsWith('http') ? website : `https://${website}`}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
        >
          Visit website ↗
        </a>
      )}
    </div>
  );
}
