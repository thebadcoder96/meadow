import { create } from 'zustand';
import { readSetting, writeSetting } from '@/db/settingsStore';

export type CardType = 'basic' | 'cloze' | 'mcq';

interface SettingsState {
  lastDeckId: string | null;
  lastCardType: CardType;
  addAnother: boolean;
  setLastDeckId: (id: string) => void;
  setLastCardType: (t: CardType) => void;
  setAddAnother: (b: boolean) => void;
  hydrate: () => Promise<void>;
}

export const useSettings = create<SettingsState>((set) => ({
  lastDeckId: null,
  lastCardType: 'basic',
  addAnother: true,
  setLastDeckId: (id) => {
    set({ lastDeckId: id });
    void writeSetting('last_deck_id', id);
  },
  setLastCardType: (t) => {
    set({ lastCardType: t });
    void writeSetting('last_card_type', t);
  },
  setAddAnother: (b) => {
    set({ addAnother: b });
    void writeSetting('add_another', b ? '1' : '0');
  },
  hydrate: async () => {
    const [deckId, cardType, addAnother] = await Promise.all([
      readSetting('last_deck_id'),
      readSetting('last_card_type'),
      readSetting('add_another'),
    ]);
    set({
      lastDeckId: deckId ?? null,
      lastCardType: cardType === 'cloze' || cardType === 'mcq' ? cardType : 'basic',
      addAnother: addAnother === undefined ? true : addAnother === '1',
    });
  },
}));
