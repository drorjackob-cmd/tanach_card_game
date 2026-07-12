const KEY = 'tanakh-timeline-progress-v1';

export function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || { books: {} };
  } catch {
    return { books: {} };
  }
}

// mode: 'rounds' (משחק בסבבים) או 'full' (אתגר הספר המלא)
export function saveResult(bookId, mode, { attempts, hints, score, timeMs }) {
  const progress = loadProgress();
  const book = (progress.books[bookId] = progress.books[bookId] || {});
  const entry = (book[mode] = book[mode] || {});
  const newBestScore = entry.bestScore == null || score > entry.bestScore;
  const newBestTime = entry.bestTimeMs == null || timeMs < entry.bestTimeMs;
  entry.completed = true;
  entry.lastAttempts = attempts;
  entry.lastHints = hints;
  if (newBestScore) entry.bestScore = score;
  if (newBestTime) entry.bestTimeMs = timeMs;
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // גלישה פרטית — המשחק ימשיך לעבוד בלי שמירה
  }
  return { newBestScore, newBestTime };
}

export function formatTime(ms) {
  const total = Math.round(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
