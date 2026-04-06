import { useState, useMemo } from 'react';
import { SUPPLEMENTS, CATEGORIES } from '../utils/supplements';
import SupplementCard from './SupplementCard';
import { useAuth } from '../context/AuthContext';
import AuthModal from './AuthModal';
import styles from './SupplementsPage.module.css';

const SORT_OPTIONS = [
  { value: 'default', label: 'Default' },
  { value: 'az',      label: 'A → Z' },
  { value: 'saved',   label: 'Saved first' },
];

export default function SupplementsPage() {
  const [category, setCategory]   = useState('all');
  const [query, setQuery]         = useState('');
  const [sort, setSort]           = useState('default');
  const [showAuth, setShowAuth]   = useState(false);

  const { user, getFavourites, toggleFavourite, isFavourite } = useAuth();

  // saved supplement IDs stored separately in localStorage per user
  const getSavedSupps = () => {
    if (!user) return [];
    try { return JSON.parse(localStorage.getItem(`hf_supps_${user.email}`) || '[]'); }
    catch { return []; }
  };
  const setSavedSupps = (ids) => {
    if (!user) return;
    localStorage.setItem(`hf_supps_${user.email}`, JSON.stringify(ids));
  };

  const [, forceUpdate] = useState(0);

  const isSupplementSaved = (id) => getSavedSupps().includes(id);

  const handleSave = (supp) => {
    if (!user) { setShowAuth(true); return; }
    const saved = getSavedSupps();
    const idx = saved.indexOf(supp.id);
    if (idx >= 0) saved.splice(idx, 1);
    else saved.push(supp.id);
    setSavedSupps(saved);
    forceUpdate((n) => n + 1);
  };

  const filtered = useMemo(() => {
    let list = SUPPLEMENTS;
    if (category !== 'all') list = list.filter((s) => s.category === category);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          s.benefits.some((b) => b.toLowerCase().includes(q)) ||
          s.tag.toLowerCase().includes(q)
      );
    }
    if (sort === 'az') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'saved') {
      const saved = getSavedSupps();
      list = [...list].sort((a, b) => {
        const aS = saved.includes(a.id) ? 0 : 1;
        const bS = saved.includes(b.id) ? 0 : 1;
        return aS - bS;
      });
    }
    return list;
  }, [category, query, sort]);

  const savedCount = getSavedSupps().length;

  return (
    <div className={styles.page}>
      {/* Hero */}
      <div className={styles.hero}>
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>Supplements & Nutrition</h1>
          <p className={styles.heroSub}>
            Evidence-based guidance on vitamins, minerals, and supplements.
            Click any card to learn about benefits, dosing, and food sources.
          </p>
          {user && savedCount > 0 && (
            <div className={styles.savedBadge}>
              ♥ {savedCount} supplement{savedCount !== 1 ? 's' : ''} saved
            </div>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className={styles.controls}>
        <div className={styles.searchRow}>
          <div className={styles.searchWrap}>
            <SearchIcon />
            <input
              className={styles.searchInput}
              type="text"
              placeholder="Search vitamins, minerals, benefits…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button className={styles.clearBtn} onClick={() => setQuery('')}>✕</button>
            )}
          </div>
          <select
            className={styles.sortSelect}
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        <div className={styles.categories}>
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              className={`${styles.catChip}${category === c.id ? ` ${styles.catOn}` : ''}`}
              onClick={() => setCategory(c.id)}
            >
              <span className={styles.catEmoji}>{c.emoji}</span>
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className={styles.results}>
        <div className={styles.resultsHeader}>
          <span className={styles.count}>
            {filtered.length} supplement{filtered.length !== 1 ? 's' : ''}
          </span>
          {!user && (
            <span className={styles.loginNudge}>
              <button onClick={() => setShowAuth(true)}>Sign in</button> to save supplements
            </span>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className={styles.empty}>
            <span>🔍</span>
            <p>No supplements match your search. Try a different term or category.</p>
          </div>
        ) : (
          <div className={styles.grid}>
            {filtered.map((s) => (
              <SupplementCard
                key={s.id}
                supplement={s}
                isSaved={isSupplementSaved(s.id)}
                onSave={handleSave}
              />
            ))}
          </div>
        )}
      </div>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </div>
  );
}

function SearchIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, color: 'var(--muted)' }}>
      <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
    </svg>
  );
}
