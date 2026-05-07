import { create } from 'zustand';

export type CardType = 'basic' | 'cloze' | 'mcq';

interface SettingsState {
  lastDeckId: string | null;
  lastCardType: CardType;
  addAnother: boolean;
  setLastDeckId: (id: string) => void;
  setLastCardType: (t: CardType) => void;
  setAddAnother: (b: boolean) => void;
}

export const useSettings = create<SettingsState>((set) => ({
  lastDeckId: null,
  lastCardType: 'basic',
  addAnother: true,
  setLastDeckId: (id) => set({ lastDeckId: id }),
  setLastCardType: (t) => set({ lastCardType: t }),
  setAddAnother: (b) => set({ addAnother: b }),
}));
