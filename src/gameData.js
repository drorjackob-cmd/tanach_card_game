import raw from '../data/tanakh-timeline-data-v2.1.json';

export const BOOKS = [...raw.books].sort((a, b) => a.order - b.order);

// צבע ייחודי לכל ספר — משמש לכרטיס הספר ולמקום השמור כשאין איור
export const BOOK_COLORS = {
  bereshit: '#BC5B38',
  shemot: '#2F6187',
  vayikra: '#8E5A3B',
  bamidbar: '#A87B2F',
  dvarim: '#6E7F52',
  yehoshua: '#3E7C6F',
  shoftim: '#9C4131',
  'shmuel-a': '#50719B',
  'shmuel-b': '#2C4A6E',
  'melachim-a': '#8C6A2F',
  'melachim-b': '#7B5B4C',
};

export function sortedUnits(book) {
  return [...book.units].sort((a, b) => a.n - b.n);
}

// חלוקה לסבבים של יחידות רצופות, עד 8 כרטיסיות בסבב, בגדלים שווים ככל האפשר
export function buildRounds(units) {
  const count = Math.max(1, Math.ceil(units.length / 8));
  const base = Math.floor(units.length / count);
  const extra = units.length % count;
  const rounds = [];
  let i = 0;
  for (let r = 0; r < count; r++) {
    const size = base + (r < extra ? 1 : 0);
    rounds.push(units.slice(i, i + size));
    i += size;
  }
  return rounds;
}

// ערבוב פישר-ייטס; לעולם לא מחזיר סדר שכבר פתור
export function shuffleIds(units) {
  const ids = units.map((u) => u.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  if (ids.length > 1 && ids.every((id, i) => id === units[i].id)) {
    [ids[0], ids[1]] = [ids[1], ids[0]];
  }
  return ids;
}
