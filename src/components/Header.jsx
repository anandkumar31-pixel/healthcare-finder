import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import AuthModal from './AuthModal';
import ProfileModal from './ProfileModal';
import styles from './Header.module.css';

export default function Header({ page, onPageChange, onFavouritesClick, favouritesOpen }) {
  const { user } = useAuth();
  const [showAuth, setShowAuth] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  return (
    <>
      <header className={styles.header}>
        <div className={styles.left}>
          <div className={styles.logo}>Find<span>Care</span></div>
          <nav className={styles.nav}>
            <button
              className={`${styles.navTab}${page === 'finder' ? ` ${styles.navActive}` : ''}`}
              onClick={() => onPageChange('finder')}
            >
              <MapPinIcon /> Provider Finder
            </button>
            <button
              className={`${styles.navTab}${page === 'supplements' ? ` ${styles.navActive}` : ''}`}
              onClick={() => onPageChange('supplements')}
            >
              <LeafIcon /> Supplements
            </button>
            <button
              className={`${styles.navTab}${page === 'wellbeing' ? ` ${styles.navActive}` : ''}`}
              onClick={() => onPageChange('wellbeing')}
            >
              <SpaIcon /> Wellbeing
            </button>
          </nav>
        </div>

        <div className={styles.right}>
          {user ? (
            <>
              {page === 'finder' && (
                <button
                  className={`${styles.iconBtn}${favouritesOpen ? ` ${styles.active}` : ''}`}
                  onClick={onFavouritesClick}
                  title="Saved providers"
                >
                  <HeartIcon /> Saved
                </button>
              )}
              <button className={styles.avatarBtn} onClick={() => setShowProfile(true)}>
                {user.name.charAt(0).toUpperCase()}
              </button>
            </>
          ) : (
            <button className={styles.signInBtn} onClick={() => setShowAuth(true)}>
              Sign in
            </button>
          )}
        </div>
      </header>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
      {showProfile && <ProfileModal onClose={() => setShowProfile(false)} />}
    </>
  );
}

function HeartIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
    </svg>
  );
}
function MapPinIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
    </svg>
  );
}
function LeafIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
    </svg>
  );
}
function SpaIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22c4.97 0 9-3.58 9-8 0-3.87-2.69-7.16-6.5-8C13.72 4.37 12 2 12 2S10.28 4.37 9.5 6C5.69 6.84 3 10.13 3 14c0 4.42 4.03 8 9 8z"/>
    </svg>
  );
}
