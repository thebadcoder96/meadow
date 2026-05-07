export interface Verse {
  text: string;
  ref: string;
  weight: number; // higher = picked more often
}

export const verses: Verse[] = [
  { text: 'I can do all things through Christ who strengthens me.', ref: 'Phil 4:13', weight: 5 },
  { text: 'For I know the plans I have for you, declares the Lord.', ref: 'Jer 29:11', weight: 1 },
  { text: 'God is within her, she will not fall.', ref: 'Psalm 46:5', weight: 1 },
  { text: 'They will run and not grow weary.', ref: 'Isaiah 40:31', weight: 1 },
  { text: 'Trust in the Lord with all your heart.', ref: 'Proverbs 3:5-6', weight: 1 },
];

export function pickVerse(date: Date = new Date(), pool: Verse[] = verses): Verse {
  const weighted: Verse[] = [];
  for (const v of pool) for (let i = 0; i < v.weight; i++) weighted.push(v);
  const dayOfYear = Math.floor(
    (date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000,
  );
  const safeIdx = ((dayOfYear % weighted.length) + weighted.length) % weighted.length;
  return weighted[safeIdx]!;
}
