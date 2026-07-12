import { BOOKS, BOOK_COLORS, sortedUnits, buildRounds } from '../gameData';
import { loadProgress, formatTime } from '../storage';

function RecordCell({ entry }) {
  if (!entry?.completed) return <td className="rec-empty">—</td>;
  return (
    <td>
      {entry.bestScore != null && <>🏅 {entry.bestScore} · </>}⏱ {formatTime(entry.bestTimeMs)}
    </td>
  );
}

export default function HomeScreen({ onSelectBook }) {
  const progress = loadProgress();
  const completedCount = BOOKS.filter((b) => progress.books[b.id]?.rounds?.completed).length;
  const recordBooks = BOOKS.filter(
    (b) => progress.books[b.id]?.rounds?.completed || progress.books[b.id]?.full?.completed,
  );

  return (
    <div className="screen home-screen">
      <header className="home-header">
        <h1>מסע בתנ״ך</h1>
        <p className="subtitle">סדרו את סיפורי כל ספר לפי סדר הופעתם — מבראשית ועד מלכים ב</p>
        {completedCount > 0 && (
          <p className="home-progress">
            הושלמו {completedCount} מתוך {BOOKS.length} ספרים ⭐
          </p>
        )}
      </header>

      <main className="book-grid">
        {BOOKS.map((book) => {
          const color = BOOK_COLORS[book.id];
          const roundsCount = buildRounds(sortedUnits(book)).length;
          const saved = progress.books[book.id] || {};
          const done = saved.rounds?.completed;
          const fullDone = saved.full?.completed;
          return (
            <button
              key={book.id}
              className="book-card"
              style={{ '--book-color': color }}
              onClick={() => onSelectBook(book.id)}
            >
              <span className="book-name">{book.name}</span>
              <span className="book-meta">
                {book.units.length} סיפורים · {roundsCount} סבבים
              </span>
              <span className="book-badges">
                {done && <span className="badge badge-done">✓ הושלם</span>}
                {fullDone && <span className="badge badge-full">⭐ הספר המלא</span>}
                {done && saved.rounds.bestScore != null && (
                  <span className="badge badge-time">🏅 {saved.rounds.bestScore}</span>
                )}
              </span>
            </button>
          );
        })}
      </main>

      {recordBooks.length > 0 && (
        <section className="records">
          <h2>🏅 טבלת השיאים שלי</h2>
          <table>
            <thead>
              <tr>
                <th>ספר</th>
                <th>משחק בסבבים</th>
                <th>הספר המלא</th>
              </tr>
            </thead>
            <tbody>
              {recordBooks.map((book) => (
                <tr key={book.id}>
                  <td className="rec-name" style={{ color: BOOK_COLORS[book.id] }}>
                    {book.name}
                  </td>
                  <RecordCell entry={progress.books[book.id]?.rounds} />
                  <RecordCell entry={progress.books[book.id]?.full} />
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <footer className="home-footer">
        נבנה לפי תוכנית הלימודים של החמ״ד · חטיבת ביניים וכיתה יא
      </footer>
    </div>
  );
}
