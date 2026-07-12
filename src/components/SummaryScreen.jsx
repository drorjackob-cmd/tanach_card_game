import { useMemo } from 'react';
import { BOOK_COLORS } from '../gameData';
import { formatTime } from '../storage';

const CONFETTI_COLORS = ['#bc5b38', '#2c4a6e', '#2f7a4d', '#c99a3f', '#8c6a2f', '#4e6e9e'];

function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 60 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 2.5,
        duration: 3 + Math.random() * 2.5,
        size: 7 + Math.random() * 7,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        rotate: Math.random() * 360,
      })),
    [],
  );

  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 0.45,
            backgroundColor: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            transform: `rotate(${p.rotate}deg)`,
          }}
        />
      ))}
    </div>
  );
}

export default function SummaryScreen({ book, mode, stats, records, onHome, onReplay, onFullChallenge }) {
  const color = BOOK_COLORS[book.id];

  return (
    <div className="screen summary-screen" style={{ '--book-color': color }}>
      <Confetti />
      <div className="summary-card">
        <span className="summary-emoji">🎉</span>
        <h2>כל הכבוד!</h2>
        <p className="summary-text">
          {mode === 'full'
            ? `סידרתם את כל ספר ${book.name} ברצף אחד — הישג של ממש!`
            : `סיימתם את כל הסבבים של ספר ${book.name}`}
        </p>

        <div className="summary-stats">
          <div className="stat-tile stat-tile-score">
            <span className="stat-value">🏅 {stats.score}</span>
            <span className="stat-label">ניקוד</span>
            {records.newBestScore && <span className="stat-record">שיא חדש! ⭐</span>}
          </div>
          <div className="stat-tile">
            <span className="stat-value">{formatTime(stats.timeMs)}</span>
            <span className="stat-label">זמן</span>
            {records.newBestTime && <span className="stat-record">שיא חדש! ⭐</span>}
          </div>
          <div className="stat-tile">
            <span className="stat-value">{stats.attempts}</span>
            <span className="stat-label">בדיקות</span>
          </div>
          <div className="stat-tile">
            <span className="stat-value">{stats.hints}</span>
            <span className="stat-label">רמזים</span>
          </div>
        </div>

        <div className="summary-actions">
          {mode === 'rounds' && (
            <button className="btn-primary btn-challenge" onClick={onFullChallenge}>
              🏆 סדר את כל הספר — אתגר לקראת הבגרות
            </button>
          )}
          <button className="btn-secondary" onClick={onReplay}>
            שחקו שוב
          </button>
          <button className="btn-secondary" onClick={onHome}>
            חזרה לכל הספרים
          </button>
        </div>
      </div>
    </div>
  );
}
