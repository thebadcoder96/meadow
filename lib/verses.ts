export interface Encouragement {
  text: string;
  ref: string;
  category: 'courage' | 'peace' | 'endurance' | 'focus';
  kind: 'verse' | 'note';
  weight: number;
}

export const encouragements: Encouragement[] = [
  { text: 'I can do all things through Christ who gives me strength.', ref: 'Philippians 4:13', category: 'courage', kind: 'verse', weight: 5 },
  { text: 'Be anxious for nothing.', ref: 'Philippians 4:6-7', category: 'peace', kind: 'verse', weight: 3 },
  { text: 'Do not worry about tomorrow.', ref: 'Matthew 6:34', category: 'peace', kind: 'verse', weight: 2 },
  { text: 'Be strong and courageous.', ref: 'Joshua 1:9', category: 'courage', kind: 'verse', weight: 2 },
  { text: 'Those who wait upon the LORD will renew their strength.', ref: 'Isaiah 40:31', category: 'endurance', kind: 'verse', weight: 2 },
  { text: 'Let us not grow weary in well-doing.', ref: 'Galatians 6:9', category: 'endurance', kind: 'verse', weight: 2 },
  { text: 'Trust in the LORD with all your heart.', ref: 'Proverbs 3:5-6', category: 'peace', kind: 'verse', weight: 2 },
  { text: 'For I know the plans I have for you.', ref: 'Jeremiah 29:11', category: 'peace', kind: 'verse', weight: 2 },
  { text: 'God is within her; she will not be moved.', ref: 'Psalm 46:5', category: 'courage', kind: 'verse', weight: 1 },
  { text: 'Cast all your anxiety on Him, because He cares for you.', ref: '1 Peter 5:7', category: 'peace', kind: 'verse', weight: 2 },
  { text: 'God has not given us a spirit of fear, but of power, love, and self-control.', ref: '2 Timothy 1:7', category: 'courage', kind: 'verse', weight: 2 },
  { text: 'Whatever you do, work at it with all your heart.', ref: 'Colossians 3:23', category: 'focus', kind: 'verse', weight: 1 },
  { text: 'If any of you lacks wisdom, he should ask God.', ref: 'James 1:5', category: 'focus', kind: 'verse', weight: 1 },
  { text: 'My help comes from the LORD.', ref: 'Psalm 121:2', category: 'peace', kind: 'verse', weight: 1 },
  { text: 'His mercies are new every morning.', ref: 'Lamentations 3:22-23', category: 'endurance', kind: 'verse', weight: 1 },
  { text: 'One question at a time.', ref: 'study note', category: 'focus', kind: 'note', weight: 2 },
  { text: 'Read slowly. Choose clearly. Keep going.', ref: 'study note', category: 'focus', kind: 'note', weight: 1 },
  { text: 'You only need the next right rep.', ref: 'study note', category: 'focus', kind: 'note', weight: 1 },
];

export const verses = encouragements.filter((item) => item.kind === 'verse');

export function pickEncouragement(date: Date = new Date(), offset = 0, pool: Encouragement[] = verses): Encouragement {
  const weighted: Encouragement[] = [];
  for (const v of pool) for (let i = 0; i < v.weight; i++) weighted.push(v);
  const dayOfYear = Math.floor(
    (date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000,
  );
  const weightedIdx = ((dayOfYear % weighted.length) + weighted.length) % weighted.length;
  const first = weighted[weightedIdx]!;

  if (offset === 0 || pool.length < 2) return first;

  const uniqueByRef = new Map<string, Encouragement>();
  pool.forEach((item) => uniqueByRef.set(item.ref, item));
  const rest = [...uniqueByRef.values()].filter((item) => item.ref !== first.ref);
  if (rest.length === 0) return first;

  const start = dayOfYear % rest.length;
  const safeOffset = Math.abs(offset) - 1;
  return rest[(start + safeOffset) % rest.length]!;
}

export function pickVerse(date: Date = new Date(), pool: Encouragement[] = verses): Encouragement {
  return pickEncouragement(date, 0, pool);
}
