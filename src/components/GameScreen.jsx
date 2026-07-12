import { useEffect, useMemo, useRef, useState } from 'react';
import { BOOK_COLORS, sortedUnits, buildRounds, shuffleIds } from '../gameData';
import { formatTime } from '../storage';
import UnitCard from './UnitCard';

const START_SCORE = 100;
const FAIL_PENALTY = 5;
const HINT_PENALTY = 3;

export default function GameScreen({ book, mode, onExit, onComplete }) {
  const color = BOOK_COLORS[book.id];

  const rounds = useMemo(() => {
    const units = sortedUnits(book);
    return mode === 'full' ? [units] : buildRounds(units);
  }, [book, mode]);

  const unitById = useMemo(() => new Map(book.units.map((u) => [u.id, u])), [book]);

  const [roundIdx, setRoundIdx] = useState(0);
  const roundUnits = rounds[roundIdx];

  const [order, setOrder] = useState(() => shuffleIds(rounds[0]));
  const [marks, setMarks] = useState({}); // id -> 'ok' | 'wrong'
  const [locked, setLocked] = useState(() => new Set()); // כרטיסיות שאושרו — נעולות במקומן
  const [revealedRefs, setRevealedRefs] = useState(() => new Set());
  const [selectedId, setSelectedId] = useState(null);
  const [dragId, setDragId] = useState(null);
  const [attempts, setAttempts] = useState(0);
  const [hints, setHints] = useState(0);
  const [score, setScore] = useState(START_SCORE);
  const [failedChecks, setFailedChecks] = useState(0); // פסילות בסבב הנוכחי
  const [roundDone, setRoundDone] = useState(false);
  const [lastCheck, setLastCheck] = useState(null); // { correct, total, refsRevealed }

  const startRef = useRef(Date.now());
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setElapsed(Date.now() - startRef.current), 1000);
    return () => clearInterval(t);
  }, []);

  const isCorrectAt = (id) => roundUnits[order.indexOf(id)]?.id === id;

  function changeOrder(next) {
    setOrder(next);
    const kept = {};
    locked.forEach((id) => {
      kept[id] = 'ok';
    });
    setMarks(kept);
    setLastCheck(null);
  }

  function handleCardTap(id) {
    if (roundDone || locked.has(id)) return;
    if (selectedId == null) {
      setSelectedId(id);
    } else if (selectedId === id) {
      setSelectedId(null);
    } else {
      const next = [...order];
      const a = next.indexOf(selectedId);
      const b = next.indexOf(id);
      [next[a], next[b]] = [next[b], next[a]];
      changeOrder(next);
      setSelectedId(null);
    }
  }

  function handleDragStart(e, id) {
    if (roundDone || locked.has(id)) {
      e.preventDefault();
      return;
    }
    setDragId(id);
    setSelectedId(null);
    e.dataTransfer.effectAllowed = 'move';
  }

  // הזזה בין המקומות הפנויים בלבד — כרטיסיות נעולות נשארות במקומן
  function handleDragOver(e, overId) {
    e.preventDefault();
    if (!dragId || dragId === overId || locked.has(overId)) return;
    const freeIdx = [];
    order.forEach((id, i) => {
      if (!locked.has(id)) freeIdx.push(i);
    });
    const items = freeIdx.map((i) => order[i]);
    const from = items.indexOf(dragId);
    const to = items.indexOf(overId);
    if (from === -1 || to === -1 || from === to) return;
    items.splice(from, 1);
    items.splice(to, 0, dragId);
    const next = [...order];
    freeIdx.forEach((pos, k) => {
      next[pos] = items[k];
    });
    changeOrder(next);
  }

  function handleDragEnd() {
    setDragId(null);
  }

  function handleCheck() {
    const nextMarks = {};
    const nextLocked = new Set(locked);
    let correct = 0;
    order.forEach((id, i) => {
      if (roundUnits[i].id === id) {
        nextMarks[id] = 'ok';
        nextLocked.add(id);
        correct++;
      } else {
        nextMarks[id] = 'wrong';
      }
    });
    setMarks(nextMarks);
    setLocked(nextLocked);
    setAttempts((a) => a + 1);
    setSelectedId(null);
    if (correct === order.length) {
      setLastCheck({ correct, total: order.length, refsRevealed: false });
      setRoundDone(true);
      return;
    }
    setScore((s) => Math.max(0, s - FAIL_PENALTY));
    // מראה מקום נחשף אוטומטית רק מהפסילה השנייה, ורק על כרטיסיות שגויות
    const failCount = failedChecks + 1;
    setFailedChecks(failCount);
    let refsRevealed = revealedRefs.size > 0;
    if (failCount >= 2) {
      const revealed = new Set(revealedRefs);
      order.forEach((id) => {
        if (nextMarks[id] === 'wrong') revealed.add(id);
      });
      setRevealedRefs(revealed);
      refsRevealed = true;
    }
    setLastCheck({ correct, total: order.length, refsRevealed });
  }

  // רמז יזום: חושף מראה מקום של כרטיסייה אחת (עדיפות לשגויה), תמורת ניקוד
  function handleHint() {
    if (roundDone) return;
    const unrevealed = order.filter((id) => !revealedRefs.has(id));
    if (!unrevealed.length) return;
    const target = unrevealed.find((id) => !isCorrectAt(id)) ?? unrevealed[0];
    setRevealedRefs(new Set([...revealedRefs, target]));
    setHints((h) => h + 1);
    setScore((s) => Math.max(0, s - HINT_PENALTY));
  }

  function handleNext() {
    const nextIdx = roundIdx + 1;
    if (nextIdx < rounds.length) {
      setRoundIdx(nextIdx);
      setOrder(shuffleIds(rounds[nextIdx]));
      setMarks({});
      setLocked(new Set());
      setRevealedRefs(new Set());
      setSelectedId(null);
      setFailedChecks(0);
      setRoundDone(false);
      setLastCheck(null);
    } else {
      onComplete({ attempts, hints, score, timeMs: Date.now() - startRef.current });
    }
  }

  function handleExit() {
    if (window.confirm('לצאת מהמשחק? ההתקדמות בספר הזה תאבד.')) onExit();
  }

  const isLastRound = roundIdx === rounds.length - 1;
  const hintDisabled = roundDone || order.every((id) => revealedRefs.has(id));
  const rangeLabel =
    mode === 'full'
      ? 'כל הספר ברצף אחד'
      : `סיפורים ${roundUnits[0].n}–${roundUnits[roundUnits.length - 1].n} מתוך ${book.units.length}`;

  return (
    <div className="screen game-screen" style={{ '--book-color': color }}>
      <header className="game-header">
        <button className="btn-ghost" onClick={handleExit}>
          יציאה
        </button>
        <div className="game-title">
          <h2>{book.name}</h2>
          <span className="game-subtitle">
            {mode === 'full' ? 'אתגר הספר המלא' : `סבב ${roundIdx + 1} מתוך ${rounds.length}`} · {rangeLabel}
          </span>
        </div>
        <div className="game-stats">
          <span>⏱ {formatTime(elapsed)}</span>
          <span>🏅 {score}</span>
        </div>
      </header>

      {mode !== 'full' && rounds.length > 1 && (
        <div className="round-dots" aria-hidden="true">
          {rounds.map((_, i) => (
            <span
              key={i}
              className={`dot ${i < roundIdx ? 'dot-done' : ''} ${i === roundIdx ? 'dot-current' : ''}`}
            />
          ))}
        </div>
      )}

      <p className="hint">
        {selectedId
          ? 'הקישו על כרטיסייה נוספת כדי להחליף ביניהן, או שוב על אותה כרטיסייה לביטול'
          : 'סדרו את הכרטיסיות לפי סדר הופעתן בספר — גררו כרטיסייה למקומה, או הקישו על שתי כרטיסיות כדי להחליף ביניהן'}
      </p>

      <main className="card-grid">
        {order.map((id, i) => {
          const unit = unitById.get(id);
          return (
            <UnitCard
              key={id}
              unit={unit}
              slot={i + 1}
              color={color}
              mark={marks[id]}
              showRef={revealedRefs.has(id)}
              selected={selectedId === id}
              dragging={dragId === id}
              locked={locked.has(id)}
              disabled={roundDone}
              onTap={handleCardTap}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDragEnd={handleDragEnd}
            />
          );
        })}
      </main>

      <div className="action-bar">
        {roundDone ? (
          <>
            <span className="feedback feedback-ok">כל הכבוד! הסדר נכון 🎉</span>
            <button className="btn-primary btn-success" onClick={handleNext}>
              {isLastRound ? 'לסיכום' : 'לסבב הבא'}
            </button>
          </>
        ) : (
          <>
            {lastCheck && (
              <span className="feedback feedback-err">
                {lastCheck.correct} מתוך {lastCheck.total} במקום הנכון —{' '}
                {lastCheck.refsRevealed
                  ? 'היעזרו במראי המקום שנחשפו כדי לתקן'
                  : 'הכרטיסיות האדומות אינן במקומן'}
              </span>
            )}
            <button className="btn-secondary btn-hint" onClick={handleHint} disabled={hintDisabled}>
              💡 רמז (עולה {HINT_PENALTY} נק׳)
            </button>
            <button className="btn-primary" onClick={handleCheck}>
              בדיקה
            </button>
          </>
        )}
      </div>
    </div>
  );
}
