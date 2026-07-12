import { useState } from 'react';
import { BOOKS } from './gameData';
import { saveResult } from './storage';
import HomeScreen from './components/HomeScreen';
import GameScreen from './components/GameScreen';
import SummaryScreen from './components/SummaryScreen';

export default function App() {
  const [view, setView] = useState({ screen: 'home' });

  if (view.screen === 'home') {
    return <HomeScreen onSelectBook={(bookId) => setView({ screen: 'game', bookId, mode: 'rounds' })} />;
  }

  const book = BOOKS.find((b) => b.id === view.bookId);

  if (view.screen === 'game') {
    return (
      <GameScreen
        key={`${view.bookId}-${view.mode}`}
        book={book}
        mode={view.mode}
        onExit={() => setView({ screen: 'home' })}
        onComplete={(stats) => {
          const records = saveResult(book.id, view.mode, stats);
          setView({ screen: 'summary', bookId: book.id, mode: view.mode, stats, records });
        }}
      />
    );
  }

  return (
    <SummaryScreen
      book={book}
      mode={view.mode}
      stats={view.stats}
      records={view.records}
      onHome={() => setView({ screen: 'home' })}
      onReplay={() => setView({ screen: 'game', bookId: book.id, mode: view.mode })}
      onFullChallenge={() => setView({ screen: 'game', bookId: book.id, mode: 'full' })}
    />
  );
}
