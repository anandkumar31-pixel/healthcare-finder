import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import styles from './SupplementCard.module.css';

const TAG_COLORS = {
  accent:  { bg: 'var(--accent-dim)',     text: 'var(--accent-text)',  border: 'var(--accent)' },
  orange:  { bg: '#2d1e0f',               text: '#f0a050',             border: '#7a4a1a' },
  blue:    { bg: '#0d1f35',               text: '#7db8f0',             border: '#1a4a7a' },
  purple:  { bg: '#1e1535',               text: '#b085f5',             border: '#5a3a8a' },
  green:   { bg: '#0d2015',               text: '#6dd08a',             border: '#1a5a2a' },
  red:     { bg: 'var(--red-bg)',          text: 'var(--red)',          border: 'var(--red-border)' },
};

export default function SupplementCard({ supplement, onSave, isSaved }) {
  const [expanded, setExpanded] = useState(false);
  const { user } = useAuth();
  const { name, category, dose, tag, tagColor, description, benefits, whoFor, caution, food } = supplement;
  const tc = TAG_COLORS[tagColor] || TAG_COLORS.accent;

  return (
    <div className={`${styles.card}${expanded ? ` ${styles.open}` : ''}`}>
      <div className={styles.top} onClick={() => setExpanded((v) => !v)}>
        <div className={styles.mainInfo}>
          <div className={styles.nameRow}>
            <span className={styles.name}>{name}</span>
            <span className={styles.tag} style={{ background: tc.bg, color: tc.text, border: `1px solid ${tc.border}` }}>
              {tag}
            </span>
          </div>
          <div className={styles.dose}>{dose}</div>
        </div>
        <div className={styles.cardActions}>
          <button
            className={`${styles.heartBtn}${isSaved ? ` ${styles.saved}` : ''}`}
            onClick={(e) => { e.stopPropagation(); onSave(supplement); }}
            title={isSaved ? 'Remove from saved' : 'Save supplement'}
          >
            {isSaved ? '♥' : '♡'}
          </button>
          <span className={`${styles.chevron}${expanded ? ` ${styles.up}` : ''}`}>›</span>
        </div>
      </div>

      {expanded && (
        <div className={styles.body}>
          <p className={styles.description}>{description}</p>

          <div className={styles.grid}>
            <div className={styles.block}>
              <div className={styles.blockTitle}>Benefits</div>
              <ul className={styles.list}>
                {benefits.map((b) => <li key={b}>{b}</li>)}
              </ul>
            </div>
            <div className={styles.block}>
              <div className={styles.blockTitle}>Food sources</div>
              <ul className={styles.list}>
                {food.map((f) => <li key={f}>{f}</li>)}
              </ul>
            </div>
          </div>

          <div className={styles.block} style={{ marginTop: '0.75rem' }}>
            <div className={styles.blockTitle}>Who it's for</div>
            <p className={styles.blockText}>{whoFor}</p>
          </div>

          <div className={`${styles.block} ${styles.caution}`}>
            <div className={styles.blockTitle}>⚠ Note</div>
            <p className={styles.blockText}>{caution}</p>
          </div>

          <div className={styles.disclaimer}>
            This information is educational only. Always consult a healthcare provider before starting any supplement.
          </div>
        </div>
      )}
    </div>
  );
}
