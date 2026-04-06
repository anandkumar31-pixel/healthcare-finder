import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import styles from './ProfileModal.module.css';

export default function ProfileModal({ onClose }) {
  const { user, getFavourites, updateProfile, logout } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [saved, setSaved] = useState(false);
  const favs = getFavourites();

  const handleSave = () => {
    if (!name.trim()) return;
    updateProfile(name.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleLogout = () => {
    logout();
    onClose();
  };

  return (
    <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal}>
        <button className={styles.close} onClick={onClose}>✕</button>

        <div className={styles.avatarRow}>
          <div className={styles.avatar}>
            {user?.name?.charAt(0).toUpperCase() || '?'}
          </div>
          <div>
            <div className={styles.username}>{user?.name}</div>
            <div className={styles.email}>{user?.email}</div>
          </div>
        </div>

        <div className={styles.stats}>
          <div className={styles.stat}>
            <span className={styles.statNum}>{favs.length}</span>
            <span className={styles.statLabel}>Saved providers</span>
          </div>
        </div>

        <div className={styles.section}>
          <label className={styles.label}>Display name</label>
          <div className={styles.nameRow}>
            <input
              className={styles.input}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            />
            <button className={styles.saveBtn} onClick={handleSave}>
              {saved ? '✓ Saved' : 'Save'}
            </button>
          </div>
        </div>

        <button className={styles.logoutBtn} onClick={handleLogout}>
          Sign out
        </button>
      </div>
    </div>
  );
}
