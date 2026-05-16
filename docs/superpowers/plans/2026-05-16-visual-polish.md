# Visual Polish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace default-iOS surfaces with on-brand meadow alternatives — new folder/deck icons, branded alerts, simplified one-page import, corner-vine motifs everywhere, and restore dynamic card sizing with a scroll cap.

**Architecture:** Mostly small reusable visual components (FolderShape, DeckShape, CornerVine, CenteredOverlay, ConfirmModal) layered on top of the existing structure. New motif keys in `BotanicalMotif` mapped to existing PNGs as placeholders; swapped to GPT-generated assets when they arrive (one-line change per motif).

**Tech Stack:** React Native (Expo SDK 54), expo-router v6, react-native-reanimated 4, Lucide icons.

**Spec:** `docs/superpowers/specs/2026-05-16-visual-polish-design.md`

---

## File map

**New components:**
- `components/library/FolderShape.tsx` — solid manila-tab folder shape
- `components/library/DeckShape.tsx` — stack of 3 cards with Lucide glyph on top card
- `components/library/CornerVine.tsx` — subtle botanical accent for card corners
- `components/library/CenteredOverlay.tsx` — shared centered modal card surface (used by NewFolderOverlay + ConfirmModal)
- `components/library/ConfirmModal.tsx` — branded alert/confirm modal replacing Alert.alert
- `components/library/NewFolderOverlay.tsx` — replaces NewFolderSheet (centered overlay instead of bottom sheet)
- `hooks/useRandomMotif.ts` — picks a motif from a pool at mount

**Modified:**
- `components/home/BotanicalMotif.tsx` — add 10 new motif keys mapped to existing PNG placeholders
- `components/home/FolderRow.tsx` — use FolderShape
- `components/home/DeckRow.tsx` — use DeckShape
- `components/home/GardenCard.tsx` — Today rows use DeckShape, add CornerVine to outer card
- `components/cards/BasicCard.tsx` — restore dynamic height + ScrollView when overflow
- `components/cards/ClozeCard.tsx` — same
- `components/library/RowActionMenu.tsx` → rename to `RowActionSheet.tsx`, restyle
- `app/folder/new.tsx` — render NewFolderOverlay
- `app/folder/[id].tsx` — add import button to header, corner vine on library
- `app/index.tsx` — corner vine on library list
- `app/import/index.tsx` — full rewrite to two-state one-page
- `app/_layout.tsx` — `folder/new` no longer modal; `import/index` becomes full-screen non-modal
- `app/study/[deckId].tsx` — replace Alert.alert with ConfirmModal
- `app/deck/new.tsx` — replace Alert.alert
- `app/card/new.tsx` — replace Alert.alert (2 sites)
- `app/deck/[id].tsx` — replace Alert.alert (Delete deck)

**Deleted:**
- `components/library/RowActionMenu.tsx` (renamed to RowActionSheet)
- `components/library/NewFolderSheet.tsx` (replaced by NewFolderOverlay)

---

## Task 1: FolderShape component

**Files:**
- Create: `components/library/FolderShape.tsx`

- [ ] **Step 1: Create the component**

Create `components/library/FolderShape.tsx`:

```tsx
import { View } from 'react-native';

interface Props {
  color: string;       // hex like '#C97266'
  size?: number;       // pixel width of the body; default 42
}

function darken(hex: string, amount = 0.28): string {
  const v = hex.replace('#', '');
  if (v.length !== 6) return hex;
  const r = Math.max(0, Math.round(parseInt(v.slice(0, 2), 16) * (1 - amount)));
  const g = Math.max(0, Math.round(parseInt(v.slice(2, 4), 16) * (1 - amount)));
  const b = Math.max(0, Math.round(parseInt(v.slice(4, 6), 16) * (1 - amount)));
  const toHex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function FolderShape({ color, size = 42 }: Props) {
  const tabHeight = Math.round(size * 0.18);
  const tabWidth = Math.round(size * 0.48);
  const bodyHeight = Math.round(size * 0.78);
  const total = bodyHeight + tabHeight - 2; // small overlap

  return (
    <View style={{ width: size, height: total }}>
      <View
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: tabWidth,
          height: tabHeight,
          backgroundColor: darken(color, 0.28),
          borderTopLeftRadius: 4,
          borderTopRightRadius: 5,
        }}
      />
      <View
        style={{
          position: 'absolute',
          left: 0,
          top: tabHeight - 2,
          width: size,
          height: bodyHeight,
          backgroundColor: color,
          borderRadius: 5,
          borderTopLeftRadius: 2,
          shadowColor: '#211A13',
          shadowOpacity: 0.10,
          shadowRadius: 2,
          shadowOffset: { width: 0, height: 1 },
          elevation: 1,
        }}
      />
    </View>
  );
}
```

- [ ] **Step 2: Type-check**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add components/library/FolderShape.tsx
git commit -m "feat(library): FolderShape — solid manila-tab folder"
```

---

## Task 2: DeckShape component

**Files:**
- Create: `components/library/DeckShape.tsx`

- [ ] **Step 1: Create the component**

Create `components/library/DeckShape.tsx`:

```tsx
import { View } from 'react-native';
import { DeckIcon } from '@/components/DeckIcon';
import { useTheme } from '@/hooks/useTheme';

interface Props {
  color: string;
  emoji?: string | null;
  size?: number; // width of the top card; default 30
}

export function DeckShape({ color, emoji, size = 30 }: Props) {
  const { theme } = useTheme();
  const cardW = size;
  const cardH = Math.round(size * 1.13);
  const containerW = cardW + 12;
  const containerH = cardH + 6;

  const layer = (left: number, top: number, opacity: number, rotateDeg: number, isTop = false) => (
    <View
      key={`${left}-${top}`}
      style={{
        position: 'absolute',
        left,
        top,
        width: cardW,
        height: cardH,
        borderRadius: 5,
        borderWidth: 0.6,
        borderColor: 'rgba(0,0,0,0.10)',
        backgroundColor: color,
        opacity,
        transform: [{ rotate: `${rotateDeg}deg` }],
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#211A13',
        shadowOpacity: isTop ? 0.10 : 0,
        shadowRadius: 2,
        shadowOffset: { width: 0, height: 1 },
        elevation: isTop ? 1 : 0,
      }}
    >
      {isTop && emoji && (
        <DeckIcon name={emoji} color={theme.bg} size={Math.round(size * 0.42)} strokeWidth={2} />
      )}
    </View>
  );

  return (
    <View style={{ width: containerW, height: containerH }}>
      {layer(12, 6, 0.55, 7, false)}
      {layer(6, 3, 0.8, 3, false)}
      {layer(0, 0, 1, 0, true)}
    </View>
  );
}
```

- [ ] **Step 2: Type-check**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add components/library/DeckShape.tsx
git commit -m "feat(library): DeckShape — stack of cards with subject glyph"
```

---

## Task 3: Add 10 new motif placeholder keys to BotanicalMotif

**Files:**
- Modify: `components/home/BotanicalMotif.tsx`

- [ ] **Step 1: Extend the motif union and source map**

In `components/home/BotanicalMotif.tsx`, replace the `BotanicalMotifKind` type and `sources` map:

```ts
export type BotanicalMotifKind =
  | 'lavender'
  | 'sunflower'
  | 'sprig'
  | 'rosebud'
  | 'lily'
  | 'daisy'
  | 'forgetMeNot'
  | 'leafCluster'
  | 'vine'
  | 'lavenderSmall'
  | 'todayRestCosmos'
  | 'stampFern'
  | 'stampEucalyptus'
  | 'stampClover'
  | 'stampBluebell'
  | 'stampPoppyPod'
  | 'stampViolet'
  | 'verseOlive'
  | 'verseTwoLeaf'
  | 'verseVine'
  // — new keys, mapped to existing PNGs until GPT assets arrive —
  | 'cornerVineA'
  | 'cornerVineB'
  | 'cornerFern'
  | 'leavingPetal'
  | 'closedBud'
  | 'wiltedBell'
  | 'openingTulip'
  | 'freshSprigGreen'
  | 'importGreeting'
  | 'fallingLeaves';
```

Replace the `sources` map (add the new keys mapped to existing assets):

```ts
const sources = {
  lavender: require('@/assets/botanical-lavender.png'),
  sunflower: require('@/assets/botanical-sunflower.png'),
  sprig: require('@/assets/botanical-sprig.png'),
  rosebud: require('@/assets/botanical-rosebud.png'),
  lily: require('@/assets/botanical-lily-bud.png'),
  daisy: require('@/assets/botanical-daisy.png'),
  forgetMeNot: require('@/assets/botanical-forget-me-not.png'),
  leafCluster: require('@/assets/botanical-leaf-cluster.png'),
  vine: require('@/assets/botanical-vine.png'),
  lavenderSmall: require('@/assets/botanical-lavender-small.png'),
  todayRestCosmos: require('@/assets/botanical-today-rest-cosmos.png'),
  stampFern: require('@/assets/botanical-stamp-fern.png'),
  stampEucalyptus: require('@/assets/botanical-stamp-eucalyptus.png'),
  stampClover: require('@/assets/botanical-stamp-clover.png'),
  stampBluebell: require('@/assets/botanical-stamp-bluebell.png'),
  stampPoppyPod: require('@/assets/botanical-stamp-poppy-pod.png'),
  stampViolet: require('@/assets/botanical-stamp-violet.png'),
  verseOlive: require('@/assets/botanical-verse-olive.png'),
  verseTwoLeaf: require('@/assets/botanical-verse-two-leaf.png'),
  verseVine: require('@/assets/botanical-verse-vine.png'),
  // Placeholders — swap one line each when GPT PNGs land.
  cornerVineA: require('@/assets/botanical-vine.png'),
  cornerVineB: require('@/assets/botanical-leaf-cluster.png'),
  cornerFern: require('@/assets/botanical-stamp-fern.png'),
  leavingPetal: require('@/assets/botanical-rosebud.png'),
  closedBud: require('@/assets/botanical-lily-bud.png'),
  wiltedBell: require('@/assets/botanical-forget-me-not.png'),
  openingTulip: require('@/assets/botanical-rosebud.png'),
  freshSprigGreen: require('@/assets/botanical-sprig.png'),
  importGreeting: require('@/assets/botanical-lavender.png'),
  fallingLeaves: require('@/assets/botanical-leaf-cluster.png'),
};
```

- [ ] **Step 2: Type-check**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add components/home/BotanicalMotif.tsx
git commit -m "feat(motif): add 10 new botanical motif keys mapped to placeholders"
```

---

## Task 4: useRandomMotif hook

**Files:**
- Create: `hooks/useRandomMotif.ts`

- [ ] **Step 1: Create the hook**

Create `hooks/useRandomMotif.ts`:

```ts
import { useState } from 'react';
import type { BotanicalMotifKind } from '@/components/home/BotanicalMotif';

export function useRandomMotif(pool: BotanicalMotifKind[]): BotanicalMotifKind {
  const [motif] = useState<BotanicalMotifKind>(() => {
    if (pool.length === 0) return 'sprig';
    return pool[Math.floor(Math.random() * pool.length)]!;
  });
  return motif;
}
```

- [ ] **Step 2: Type-check**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add hooks/useRandomMotif.ts
git commit -m "feat(hooks): useRandomMotif picks from pool at mount"
```

---

## Task 5: CornerVine component

**Files:**
- Create: `components/library/CornerVine.tsx`

- [ ] **Step 1: Create the component**

Create `components/library/CornerVine.tsx`:

```tsx
import { View } from 'react-native';
import { BotanicalMotif, type BotanicalMotifKind } from '@/components/home/BotanicalMotif';

interface Props {
  motif: BotanicalMotifKind;
  placement?: 'bottomRight' | 'topLeft';
  size?: number;
  opacity?: number;
  rotation?: number; // degrees
}

export function CornerVine({
  motif,
  placement = 'bottomRight',
  size = 60,
  opacity = 0.20,
  rotation = 18,
}: Props) {
  const position =
    placement === 'bottomRight'
      ? { bottom: -10, right: -14, transform: [{ rotate: `${rotation}deg` }] }
      : { top: -14, left: -10, transform: [{ rotate: `${-rotation}deg` }] };

  return (
    <View pointerEvents="none" style={{ position: 'absolute', ...position }}>
      <BotanicalMotif kind={motif} size={size} opacity={opacity} />
    </View>
  );
}
```

- [ ] **Step 2: Type-check**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add components/library/CornerVine.tsx
git commit -m "feat(library): CornerVine subtle botanical accent for card corners"
```

---

## Task 6: CenteredOverlay shared component

**Files:**
- Create: `components/library/CenteredOverlay.tsx`

- [ ] **Step 1: Create the component**

Create `components/library/CenteredOverlay.tsx`:

```tsx
import { Modal, View, Pressable } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

interface Props {
  visible: boolean;
  onDismiss: () => void;
  children: React.ReactNode;
  /** Tap on the dimmed backdrop dismisses. Default true. */
  dismissOnBackdropPress?: boolean;
}

export function CenteredOverlay({
  visible,
  onDismiss,
  children,
  dismissOnBackdropPress = true,
}: Props) {
  const { theme } = useTheme();
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onDismiss}>
      <Pressable
        onPress={dismissOnBackdropPress ? onDismiss : undefined}
        style={{
          flex: 1,
          backgroundColor: 'rgba(33,26,19,0.36)',
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 18,
        }}
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={{
            backgroundColor: theme.bg,
            borderWidth: 1,
            borderColor: theme.border,
            borderRadius: 22,
            paddingHorizontal: 18,
            paddingVertical: 22,
            width: '100%',
            maxWidth: 360,
            shadowColor: '#211A13',
            shadowOpacity: 0.30,
            shadowRadius: 30,
            shadowOffset: { width: 0, height: 24 },
            elevation: 14,
            overflow: 'hidden',
          }}
        >
          {children}
        </Pressable>
      </Pressable>
    </Modal>
  );
}
```

- [ ] **Step 2: Type-check**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add components/library/CenteredOverlay.tsx
git commit -m "feat(library): CenteredOverlay shared modal card surface"
```

---

## Task 7: ConfirmModal component

**Files:**
- Create: `components/library/ConfirmModal.tsx`

- [ ] **Step 1: Create the component**

Create `components/library/ConfirmModal.tsx`:

```tsx
import { View, Text, Pressable } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { CenteredOverlay } from './CenteredOverlay';
import { CornerVine } from './CornerVine';
import { BotanicalMotif, type BotanicalMotifKind } from '@/components/home/BotanicalMotif';

type Tone = 'destructive' | 'warn' | 'sage';
type Variant = 'cancel' | 'primary' | 'destructive';

interface ButtonSpec {
  label: string;
  onPress: () => void;
  variant: Variant;
}

interface Props {
  visible: boolean;
  title: string;
  body?: string;
  motif: BotanicalMotifKind;
  circleTone: Tone;
  buttons: ButtonSpec[];
  layout?: 'side-by-side' | 'stacked';
  cornerMotif?: BotanicalMotifKind;
  onDismiss: () => void;
}

export function ConfirmModal({
  visible,
  title,
  body,
  motif,
  circleTone,
  buttons,
  layout = 'side-by-side',
  cornerMotif = 'vine',
  onDismiss,
}: Props) {
  const { theme } = useTheme();
  const circleBg =
    circleTone === 'destructive'
      ? 'rgba(184,92,83,0.16)'
      : circleTone === 'warn'
        ? 'rgba(229,169,46,0.22)'
        : 'rgba(85,120,93,0.16)';

  const buttonStyle = (variant: Variant) => {
    if (variant === 'primary') return { bg: theme.accent, color: theme.bg };
    if (variant === 'destructive') return { bg: theme.error, color: theme.bg };
    return { bg: theme.surfaceElevated, color: theme.textMuted };
  };

  return (
    <CenteredOverlay visible={visible} onDismiss={onDismiss}>
      <View style={{ alignItems: 'center' }}>
        <View
          style={{
            width: 78,
            height: 78,
            borderRadius: 39,
            backgroundColor: circleBg,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 12,
          }}
        >
          <View style={{ transform: [{ rotate: '-8deg' }] }}>
            <BotanicalMotif kind={motif} size={56} opacity={0.95} />
          </View>
        </View>
        <Text
          style={{
            fontFamily: theme.fonts.serifSemiBold,
            fontSize: 19,
            color: theme.text,
            textAlign: 'center',
            marginBottom: body ? 6 : 14,
          }}
        >
          {title}
        </Text>
        {body && (
          <Text
            style={{
              fontSize: 13,
              color: theme.textMuted,
              lineHeight: 18,
              textAlign: 'center',
              marginBottom: 16,
              paddingHorizontal: 4,
            }}
          >
            {body}
          </Text>
        )}
        <View
          style={{
            flexDirection: layout === 'stacked' ? 'column-reverse' : 'row',
            gap: 8,
            width: '100%',
          }}
        >
          {buttons.map((b, i) => {
            const s = buttonStyle(b.variant);
            return (
              <Pressable
                key={i}
                onPress={() => {
                  Haptics.selectionAsync();
                  b.onPress();
                }}
                style={{
                  flex: layout === 'side-by-side' ? 1 : undefined,
                  backgroundColor: s.bg,
                  borderRadius: 11,
                  paddingVertical: 12,
                  alignItems: 'center',
                }}
              >
                <Text style={{ color: s.color, fontWeight: '700', fontSize: 14 }}>{b.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      <CornerVine motif={cornerMotif} size={56} opacity={0.16} />
    </CenteredOverlay>
  );
}
```

- [ ] **Step 2: Type-check**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add components/library/ConfirmModal.tsx
git commit -m "feat(library): ConfirmModal branded replacement for Alert.alert"
```

---

## Task 8: RowActionSheet (branded replacement for RowActionMenu)

**Files:**
- Create: `components/library/RowActionSheet.tsx`
- Delete: `components/library/RowActionMenu.tsx` (after callers swap)

- [ ] **Step 1: Create the branded sheet**

Create `components/library/RowActionSheet.tsx`:

```tsx
import { Modal, View, Text, Pressable } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { FolderShape } from './FolderShape';
import { DeckShape } from './DeckShape';
import { CornerVine } from './CornerVine';

interface Action {
  label: string;
  onPress: () => void;
  destructive?: boolean;
}

interface Props {
  visible: boolean;
  kind: 'folder' | 'deck';
  name: string;
  color: string;
  emoji?: string | null;
  actions: Action[];
  onClose: () => void;
}

export function RowActionSheet({ visible, kind, name, color, emoji, actions, onClose }: Props) {
  const { theme } = useTheme();
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <Pressable
        onPress={onClose}
        style={{ flex: 1, backgroundColor: 'rgba(33,26,19,0.36)', justifyContent: 'flex-end' }}
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={{
            backgroundColor: theme.bg,
            borderTopLeftRadius: 22,
            borderTopRightRadius: 22,
            paddingHorizontal: 18,
            paddingTop: 12,
            paddingBottom: 30,
            borderTopWidth: 1,
            borderLeftWidth: 1,
            borderRightWidth: 1,
            borderColor: theme.border,
            overflow: 'hidden',
          }}
        >
          <View style={{ width: 36, height: 4, backgroundColor: theme.border, borderRadius: 2, alignSelf: 'center', marginBottom: 14 }} />
          <Text
            style={{
              fontSize: 10,
              textTransform: 'uppercase',
              letterSpacing: 1.2,
              color: theme.textMuted,
              fontWeight: '700',
              marginBottom: 8,
            }}
          >
            {kind === 'folder' ? 'Folder actions' : 'Deck actions'}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            {kind === 'folder' ? (
              <FolderShape color={color} size={32} />
            ) : (
              <DeckShape color={color} emoji={emoji} size={24} />
            )}
            <Text
              style={{ fontFamily: theme.fonts.serifSemiBold, fontSize: 18, color: theme.text, flex: 1 }}
              numberOfLines={1}
            >
              {name}
            </Text>
          </View>
          {actions.map((a, i) => (
            <Pressable
              key={i}
              onPress={() => {
                Haptics.selectionAsync();
                onClose();
                a.onPress();
              }}
              style={{
                backgroundColor: a.destructive ? theme.errorSoft : theme.surfaceElevated,
                borderRadius: 12,
                paddingVertical: 13,
                paddingHorizontal: 14,
                marginBottom: 8,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 9,
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '700',
                  color: a.destructive ? theme.error : theme.text,
                }}
              >
                {a.label}
              </Text>
            </Pressable>
          ))}
          <CornerVine motif="cornerVineA" size={56} opacity={0.16} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}
```

- [ ] **Step 2: Type-check**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add components/library/RowActionSheet.tsx
git commit -m "feat(library): RowActionSheet branded bottom sheet with preview row"
```

---

## Task 9: NewFolderOverlay (replaces NewFolderSheet)

**Files:**
- Create: `components/library/NewFolderOverlay.tsx`

- [ ] **Step 1: Create the overlay**

Create `components/library/NewFolderOverlay.tsx`:

```tsx
import { useState } from 'react';
import { View, Text, TextInput, Pressable, ActivityIndicator } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { createDeck } from '@/db/queries';
import { DECK_COLORS } from '@/lib/deckPresets';
import { CenteredOverlay } from './CenteredOverlay';
import { CornerVine } from './CornerVine';

interface Props {
  visible: boolean;
  parentId: string | null;
  parentName: string;
  onClose: () => void;
  onCreated?: () => void;
}

export function NewFolderOverlay({ visible, parentId, parentName, onClose, onCreated }: Props) {
  const { theme } = useTheme();
  const [name, setName] = useState('');
  const [color, setColor] = useState(DECK_COLORS[0]!);
  const [creating, setCreating] = useState(false);

  const onCreate = async () => {
    if (creating || name.trim().length === 0) return;
    setCreating(true);
    try {
      await createDeck({ name: name.trim(), color, parentId, kind: 'folder' });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setName('');
      setColor(DECK_COLORS[0]!);
      onCreated?.();
      onClose();
    } catch {
      setCreating(false);
    }
  };

  return (
    <CenteredOverlay visible={visible} onDismiss={onClose}>
      <Text style={{ fontFamily: theme.fonts.serifSemiBold, fontSize: 22, color: theme.text, marginBottom: 4 }}>
        New folder
      </Text>
      <Text style={{ fontSize: 13, color: theme.textMuted, marginBottom: 18 }}>
        Lands inside <Text style={{ fontWeight: '700' }}>{parentName}</Text>.
      </Text>

      <Text style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.1, color: theme.textMuted, fontWeight: '700', marginBottom: 6 }}>
        Name
      </Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="Week 3"
        placeholderTextColor={theme.textTertiary}
        autoFocus
        style={{
          backgroundColor: theme.surface,
          borderWidth: 1,
          borderColor: theme.border,
          borderRadius: 12,
          paddingVertical: 11,
          paddingHorizontal: 13,
          fontSize: 15,
          color: theme.text,
          marginBottom: 14,
        }}
      />

      <Text style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.1, color: theme.textMuted, fontWeight: '700', marginBottom: 6 }}>
        Color
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
        {DECK_COLORS.map((c) => (
          <Pressable
            key={c}
            onPress={() => {
              Haptics.selectionAsync();
              setColor(c);
            }}
            style={{
              width: 30,
              height: 30,
              borderRadius: 15,
              backgroundColor: c,
              borderWidth: c === color ? 3 : 1,
              borderColor: c === color ? theme.text : theme.border,
            }}
          />
        ))}
      </View>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Pressable
          onPress={onClose}
          style={{ flex: 1, backgroundColor: theme.surfaceElevated, borderRadius: 12, paddingVertical: 12, alignItems: 'center' }}
        >
          <Text style={{ color: theme.textMuted, fontWeight: '700', fontSize: 14 }}>Cancel</Text>
        </Pressable>
        <Pressable
          onPress={onCreate}
          disabled={creating || name.trim().length === 0}
          style={{
            flex: 1,
            backgroundColor: name.trim().length === 0 ? theme.surfaceElevated : theme.accent,
            borderRadius: 12,
            paddingVertical: 12,
            alignItems: 'center',
            opacity: name.trim().length === 0 ? 0.6 : 1,
          }}
        >
          {creating ? (
            <ActivityIndicator color={theme.bg} />
          ) : (
            <Text style={{ color: name.trim().length === 0 ? theme.textMuted : theme.bg, fontWeight: '700', fontSize: 14 }}>
              Create
            </Text>
          )}
        </Pressable>
      </View>
      <CornerVine motif="cornerVineB" placement="topLeft" size={50} opacity={0.16} />
    </CenteredOverlay>
  );
}
```

- [ ] **Step 2: Type-check**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add components/library/NewFolderOverlay.tsx
git commit -m "feat(library): NewFolderOverlay centered modal replacing the sheet"
```

---

## Task 10: Swap FolderRow + DeckRow to use new shape components

**Files:**
- Modify: `components/home/FolderRow.tsx`
- Modify: `components/home/DeckRow.tsx`

- [ ] **Step 1: Update FolderRow to use FolderShape**

In `components/home/FolderRow.tsx`, change the import block:

```tsx
import { View, Text, Pressable } from 'react-native';
import { ChevronRight, MoreHorizontal } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { AnyHref } from '@/lib/router';
import * as Haptics from 'expo-haptics';
import { FolderShape } from '@/components/library/FolderShape';
```

Remove the `Folder` import from lucide and the `hexToTint` helper.

Replace the icon block (the `<View style={{ width: 42, height: 42, ... }}>` containing the Lucide `<Folder>`):

```tsx
      <FolderShape color={color} size={40} />
```

Save the file. The `color` prop and prop signature remain unchanged.

- [ ] **Step 2: Update DeckRow to use DeckShape**

In `components/home/DeckRow.tsx`, change the imports:

```tsx
import { View, Text, Pressable } from 'react-native';
import { ChevronRight, MoreHorizontal } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { AnyHref } from '@/lib/router';
import * as Haptics from 'expo-haptics';
import { DeckShape } from '@/components/library/DeckShape';
```

Remove the `DeckIcon` import and the `hexToTint` helper.

Replace the icon block (the `<View style={{ width: 42, height: 42, ... }}>` containing `<DeckIcon>`):

```tsx
      <DeckShape color={color} emoji={emoji} size={32} />
```

- [ ] **Step 3: Type-check**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 4: Commit**

```bash
git add components/home/FolderRow.tsx components/home/DeckRow.tsx
git commit -m "feat(rows): FolderRow + DeckRow use new shape components (no frame)"
```

---

## Task 11: GardenCard Today rows use DeckShape + corner vine on outer card

**Files:**
- Modify: `components/home/GardenCard.tsx`

- [ ] **Step 1: Replace TodayDeckRow icon and add CornerVine**

In `components/home/GardenCard.tsx`, change imports:

```tsx
import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Play } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { AnyHref } from '@/lib/router';
import { BotanicalMotif, type BotanicalMotifKind } from './BotanicalMotif';
import { DeckShape } from '@/components/library/DeckShape';
import { CornerVine } from '@/components/library/CornerVine';
import * as Haptics from 'expo-haptics';
```

Remove the `DeckIcon` import and the `hexToTint` function.

In `TodayDeckRow`, replace the icon block (the `<View>` containing `<DeckIcon>`):

```tsx
      <DeckShape color={deck.color} emoji={deck.emoji} size={24} />
```

In `GardenCard`'s outer return, just before the closing `</View>` of the card, add:

```tsx
      <CornerVine motif="cornerVineA" size={64} opacity={0.18} />
```

- [ ] **Step 2: Type-check**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add components/home/GardenCard.tsx
git commit -m "feat(GardenCard): Today rows use DeckShape; add corner vine accent"
```

---

## Task 12: Restore dynamic card layout with scroll cap (BasicCard + ClozeCard)

**Files:**
- Modify: `components/cards/BasicCard.tsx`
- Modify: `components/cards/ClozeCard.tsx`

- [ ] **Step 1: Rewrite BasicCard for dynamic height with cap**

Replace the entire contents of `components/cards/BasicCard.tsx` with:

```tsx
import { useState } from 'react';
import { View, Text, Pressable, ScrollView, type LayoutChangeEvent } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, interpolate } from 'react-native-reanimated';
import { useTheme } from '@/hooks/useTheme';
import { Markdown } from '@/lib/markdown';
import type { Card } from '@/db/schema';
import { StudyStamp } from '@/components/study/StudyStamp';

interface Props {
  card: Card;
  revealed: boolean;
  stampIndex?: number;
  stampSequenceSeed?: string;
  onReveal: () => void;
}

export function BasicCard({ card, revealed, stampIndex, stampSequenceSeed, onReveal }: Props) {
  const { theme } = useTheme();
  const [availH, setAvailH] = useState<number | undefined>(undefined);
  const flip = useSharedValue(revealed ? 1 : 0);
  if (revealed && flip.value !== 1) flip.value = withSpring(1, { damping: 14, stiffness: 90 });
  if (!revealed && flip.value !== 0) flip.value = withSpring(0, { damping: 14, stiffness: 90 });

  const frontStyle = useAnimatedStyle(() => ({
    opacity: interpolate(flip.value, [0, 0.5, 1], [1, 0, 0]),
    transform: [
      { translateY: interpolate(flip.value, [0, 1], [0, -16]) },
      { scale: interpolate(flip.value, [0, 1], [1, 0.97]) },
    ],
  }));
  const backStyle = useAnimatedStyle(() => ({
    opacity: interpolate(flip.value, [0, 0.5, 1], [0, 0, 1]),
    transform: [
      { translateY: interpolate(flip.value, [0, 1], [16, 0]) },
      { scale: interpolate(flip.value, [0, 1], [0.98, 1]) },
    ],
  }));

  const onAvailLayout = (e: LayoutChangeEvent) => {
    setAvailH(e.nativeEvent.layout.height);
  };

  const cardStyle = {
    width: '100%' as const,
    minHeight: 220,
    maxHeight: availH ?? undefined,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.surface,
    overflow: 'hidden' as const,
    shadowColor: theme.text,
    shadowOpacity: theme.id === 'midnight' ? 0 : 0.05,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 1,
  };

  const scrollContainerStyle = {
    flexGrow: 1,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    paddingHorizontal: 24,
    paddingVertical: 30,
  };

  const innerStyle = { maxWidth: 330, paddingHorizontal: 16, alignItems: 'center' as const };

  return (
    <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 2 }} onLayout={onAvailLayout}>
      <Pressable onPress={onReveal}>
        <View style={cardStyle}>
          <View style={{ position: 'absolute', right: 18, bottom: 10, zIndex: 0 }} pointerEvents="none">
            <StudyStamp seed={card.id} sequenceIndex={stampIndex} sequenceSeed={stampSequenceSeed} size={136} opacity={0.15} />
          </View>

          <Animated.View
            style={[{ position: revealed ? 'absolute' : 'relative', top: 0, left: 0, right: 0, bottom: revealed ? 0 : undefined }, frontStyle]}
            pointerEvents={revealed ? 'none' : 'auto'}
          >
            <ScrollView contentContainerStyle={scrollContainerStyle} showsVerticalScrollIndicator={false}>
              <View style={innerStyle}>
                <Markdown
                  source={card.front ?? ''}
                  style={{ fontFamily: theme.fonts.serif, fontSize: 28, lineHeight: 38, color: theme.text, textAlign: 'center' }}
                  boldStyle={{ fontFamily: theme.fonts.serifSemiBold }}
                  italicStyle={{ fontFamily: theme.fonts.serifItalic }}
                />
              </View>
            </ScrollView>
          </Animated.View>

          <Animated.View
            style={[{ position: revealed ? 'relative' : 'absolute', top: 0, left: 0, right: 0, bottom: revealed ? undefined : 0 }, backStyle]}
            pointerEvents={revealed ? 'auto' : 'none'}
          >
            <ScrollView contentContainerStyle={scrollContainerStyle} showsVerticalScrollIndicator={false}>
              <View style={innerStyle}>
                {revealed && <View style={{ width: 54, height: 1, backgroundColor: theme.accent, opacity: 0.35, marginBottom: 22 }} />}
                <Markdown
                  source={card.back ?? ''}
                  style={{ fontFamily: theme.fonts.serif, fontSize: 28, lineHeight: 38, color: theme.text, textAlign: 'center' }}
                  boldStyle={{ fontFamily: theme.fonts.serifSemiBold }}
                  italicStyle={{ fontFamily: theme.fonts.serifItalic }}
                />
              </View>
            </ScrollView>
          </Animated.View>
        </View>
      </Pressable>
      {!revealed && (
        <Text style={{ color: theme.textMuted, fontFamily: theme.fonts.serifItalic, fontSize: 13, marginTop: 12, textAlign: 'center' }}>
          Tap to reveal
        </Text>
      )}
    </View>
  );
}
```

- [ ] **Step 2: Rewrite ClozeCard similarly**

Replace `components/cards/ClozeCard.tsx`:

```tsx
import { useState } from 'react';
import { View, Text, Pressable, ScrollView, type LayoutChangeEvent } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { parseCloze } from '@/lib/cloze';
import { ExplanationPanel } from '@/components/study/ExplanationPanel';
import type { Card } from '@/db/schema';
import { StudyStamp } from '@/components/study/StudyStamp';

interface Props {
  card: Card;
  revealed: boolean;
  stampIndex?: number;
  stampSequenceSeed?: string;
  onReveal: () => void;
}

export function ClozeCard({ card, revealed, stampIndex, stampSequenceSeed, onReveal }: Props) {
  const { theme } = useTheme();
  const [availH, setAvailH] = useState<number | undefined>(undefined);
  const segments = parseCloze(card.clozeText ?? '', card.clozeIndex ?? 1);

  const onAvailLayout = (e: LayoutChangeEvent) => setAvailH(e.nativeEvent.layout.height);

  return (
    <View style={{ flex: 1, justifyContent: 'center' }} onLayout={onAvailLayout}>
      <Pressable onPress={onReveal}>
        <View
          style={{
            width: '100%',
            minHeight: 220,
            maxHeight: availH,
            backgroundColor: theme.surface,
            borderWidth: 1,
            borderColor: theme.border,
            borderRadius: 22,
            overflow: 'hidden',
            shadowColor: theme.text,
            shadowOpacity: theme.id === 'midnight' ? 0 : 0.05,
            shadowRadius: 18,
            shadowOffset: { width: 0, height: 10 },
            elevation: 1,
          }}
        >
          <View style={{ position: 'absolute', right: 18, top: 8, zIndex: 0 }} pointerEvents="none">
            <StudyStamp seed={`${card.id}-cloze`} sequenceIndex={stampIndex} sequenceSeed={stampSequenceSeed} size={136} opacity={0.13} />
          </View>
          <ScrollView
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: 'center',
              paddingHorizontal: 24,
              paddingVertical: 30,
            }}
            showsVerticalScrollIndicator={false}
          >
            <Text style={{ fontFamily: theme.fonts.serif, fontSize: 25, lineHeight: 38, color: theme.text }}>
              {segments.map((seg, i) => {
                if (seg.kind === 'text') return <Text key={i}>{seg.text}</Text>;
                if (seg.kind === 'reveal')
                  return (
                    <Text key={i} style={{ fontFamily: theme.fonts.serifMedium }}>
                      {seg.text}
                    </Text>
                  );
                if (revealed) {
                  return (
                    <Text
                      key={i}
                      style={{
                        backgroundColor: theme.successSoft,
                        color: theme.text,
                        fontFamily: theme.fonts.serifSemiBold,
                        paddingHorizontal: 6,
                      }}
                    >
                      {seg.text}
                    </Text>
                  );
                }
                return (
                  <Text
                    key={i}
                    style={{
                      backgroundColor: theme.lavenderSoft,
                      color: theme.lavender,
                      fontFamily: theme.fonts.serifSemiBold,
                      letterSpacing: 1.2,
                      paddingHorizontal: 10,
                    }}
                  >
                    {seg.hint ? seg.hint : '...'}
                  </Text>
                );
              })}
            </Text>

            {revealed && card.clozeExtra && (
              <View style={{ marginTop: 22 }}>
                <ExplanationPanel label="Extra" source={card.clozeExtra} />
              </View>
            )}
          </ScrollView>
        </View>
      </Pressable>
      {!revealed && (
        <Text style={{ color: theme.textMuted, fontFamily: theme.fonts.serifItalic, fontSize: 13, textAlign: 'center', marginTop: 12 }}>
          Tap to reveal
        </Text>
      )}
    </View>
  );
}
```

- [ ] **Step 3: Type-check + tests**

Run: `npx tsc --noEmit`
Run: `npx jest --no-coverage`
Expected: both clean

- [ ] **Step 4: Commit**

```bash
git add components/cards/BasicCard.tsx components/cards/ClozeCard.tsx
git commit -m "fix(cards): dynamic height + scroll cap so content never overflows"
```

---

## Task 13: Replace all 7 Alert.alert calls with ConfirmModal

**Files:**
- Modify: `app/study/[deckId].tsx`
- Modify: `app/import/index.tsx`
- Modify: `app/deck/new.tsx`
- Modify: `app/card/new.tsx`
- Modify: `app/deck/[id].tsx`

- [ ] **Step 1: Add ConfirmModal state to study screen**

In `app/study/[deckId].tsx`, replace the `Alert` import and `confirmExit`:

```tsx
import { View, Text, Pressable } from 'react-native';
import { ConfirmModal } from '@/components/library/ConfirmModal';
```

Remove `Alert` from the `react-native` import. Add state for the modal:

```tsx
const [leaveOpen, setLeaveOpen] = useState(false);
```

Replace `confirmExit` function:

```tsx
const confirmExit = () => setLeaveOpen(true);
```

At the end of the component's JSX, just before the closing `</SafeAreaView>`, add:

```tsx
<ConfirmModal
  visible={leaveOpen}
  title="Leave study session?"
  body="Your completed reviews are saved. Unfinished cards stay due."
  motif="leavingPetal"
  circleTone="destructive"
  cornerMotif="cornerVineA"
  buttons={[
    { label: 'Keep studying', variant: 'cancel', onPress: () => setLeaveOpen(false) },
    {
      label: 'Leave',
      variant: 'destructive',
      onPress: () => {
        setLeaveOpen(false);
        router.back();
      },
    },
  ]}
  onDismiss={() => setLeaveOpen(false)}
/>
```

- [ ] **Step 2: Replace Alerts in import**

In `app/import/index.tsx`, remove `Alert` from `react-native` import, add ConfirmModal:

```tsx
import { ConfirmModal } from '@/components/library/ConfirmModal';
```

Add state at the top of the component:

```tsx
const [errorAlert, setErrorAlert] = useState<{ title: string; body: string } | null>(null);
```

Replace `Alert.alert('Could not read file', formatZodError(err));` with:

```tsx
setErrorAlert({ title: 'Could not read file', body: formatZodError(err) });
```

Replace `Alert.alert('Import failed', formatZodError(err));` with:

```tsx
setErrorAlert({ title: 'Import failed', body: formatZodError(err) });
```

Mount the ConfirmModal at the end of the JSX (before closing `</SafeAreaView>`):

```tsx
<ConfirmModal
  visible={!!errorAlert}
  title={errorAlert?.title ?? ''}
  body={errorAlert?.body}
  motif="wiltedBell"
  circleTone="warn"
  cornerMotif="cornerVineB"
  buttons={[{ label: 'OK', variant: 'primary', onPress: () => setErrorAlert(null) }]}
  onDismiss={() => setErrorAlert(null)}
/>
```

- [ ] **Step 3: Replace Alert in deck/new**

In `app/deck/new.tsx`, remove `Alert` from imports, add:

```tsx
import { useState } from 'react';
import { ConfirmModal } from '@/components/library/ConfirmModal';
```

Add state:

```tsx
const [errorAlert, setErrorAlert] = useState<string | null>(null);
```

Replace `Alert.alert('Could not save deck', 'Please try again.');` with:

```tsx
setErrorAlert('Please try again.');
```

Mount at end of JSX:

```tsx
<ConfirmModal
  visible={!!errorAlert}
  title="Could not save deck"
  body={errorAlert ?? undefined}
  motif="wiltedBell"
  circleTone="warn"
  buttons={[{ label: 'OK', variant: 'primary', onPress: () => setErrorAlert(null) }]}
  onDismiss={() => setErrorAlert(null)}
/>
```

- [ ] **Step 4: Replace 2 Alerts in card/new**

In `app/card/new.tsx`, remove `Alert`, add:

```tsx
import { useState } from 'react';
import { ConfirmModal } from '@/components/library/ConfirmModal';
```

Add state:

```tsx
const [errorAlert, setErrorAlert] = useState<{ title: string; body: string } | null>(null);
```

Replace both `Alert.alert('Could not save card', '<body>')` calls with:

```tsx
setErrorAlert({ title: 'Could not save card', body: '<the existing body text>' });
```

For the validation one: `body: 'Please mark a non-empty option as correct.'`
For the generic one: `body: 'Please try again.'`

Mount at end of JSX:

```tsx
<ConfirmModal
  visible={!!errorAlert}
  title={errorAlert?.title ?? ''}
  body={errorAlert?.body}
  motif="wiltedBell"
  circleTone="warn"
  buttons={[{ label: 'OK', variant: 'primary', onPress: () => setErrorAlert(null) }]}
  onDismiss={() => setErrorAlert(null)}
/>
```

- [ ] **Step 5: Replace Delete deck Alert**

In `app/deck/[id].tsx`, remove `Alert`, add:

```tsx
import { ConfirmModal } from '@/components/library/ConfirmModal';
```

Add state alongside others:

```tsx
const [deleteOpen, setDeleteOpen] = useState(false);
```

Replace the existing `Alert.alert('Delete deck?', ...)` block — wherever it's invoked, replace the call with `setDeleteOpen(true)`. Capture the delete logic into a function:

```tsx
const performDelete = async () => {
  setDeleteOpen(false);
  await deleteDeck(deck.id);
  router.back();
};
```

(Adjust `deleteDeck(deck.id)` to match the actual variable name in that file — it's likely already imported.)

Mount the modal in JSX:

```tsx
<ConfirmModal
  visible={deleteOpen}
  title={`Delete "${deck.name}"?`}
  body={`All ${cards.length} cards and review history will be removed. This can't be undone.`}
  motif="fallingLeaves"
  circleTone="sage"
  layout="stacked"
  cornerMotif="cornerFern"
  buttons={[
    { label: 'Keep deck', variant: 'cancel', onPress: () => setDeleteOpen(false) },
    { label: 'Delete deck', variant: 'destructive', onPress: performDelete },
  ]}
  onDismiss={() => setDeleteOpen(false)}
/>
```

- [ ] **Step 6: Type-check + tests**

Run: `npx tsc --noEmit`
Run: `npx jest --no-coverage`
Expected: both clean

- [ ] **Step 7: Commit**

```bash
git add app/study/[deckId].tsx app/import/index.tsx app/deck/new.tsx app/card/new.tsx app/deck/[id].tsx
git commit -m "feat(alerts): replace 7 Alert.alert calls with branded ConfirmModal"
```

---

## Task 14: Replace RowActionMenu callers + delete the old file

**Files:**
- Modify: `app/index.tsx`
- Modify: `app/folder/[id].tsx`
- Delete: `components/library/RowActionMenu.tsx`

- [ ] **Step 1: Swap callers**

In both `app/index.tsx` and `app/folder/[id].tsx`, change the import:

```tsx
import { RowActionSheet } from '@/components/library/RowActionSheet';
```

(Remove `RowActionMenu` import.)

Replace the `<RowActionMenu ... />` JSX block. The old shape was:

```tsx
<RowActionMenu
  visible={!!actionTarget}
  title={actionTarget?.name ?? ''}
  actions={actions}
  onClose={() => setActionTarget(null)}
/>
```

New shape:

```tsx
<RowActionSheet
  visible={!!actionTarget}
  kind={actionTarget?.kind ?? 'deck'}
  name={actionTarget?.name ?? ''}
  color={actionTarget?.color ?? '#55785D'}
  emoji={actionTarget?.emoji ?? null}
  actions={actions}
  onClose={() => setActionTarget(null)}
/>
```

- [ ] **Step 2: Delete the old menu**

Run:

```bash
git rm components/library/RowActionMenu.tsx
```

- [ ] **Step 3: Type-check**

Run: `npx tsc --noEmit`
Expected: no errors (the old file is gone, all callers swapped)

- [ ] **Step 4: Commit**

```bash
git add app/index.tsx app/folder/[id].tsx
git commit -m "feat(library): swap RowActionMenu → branded RowActionSheet"
```

---

## Task 15: folder/new route uses NewFolderOverlay + drop modal presentation

**Files:**
- Modify: `app/folder/new.tsx`
- Modify: `app/_layout.tsx`

- [ ] **Step 1: Replace folder/new contents**

Replace `app/folder/new.tsx`:

```tsx
import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { NewFolderOverlay } from '@/components/library/NewFolderOverlay';
import { getDeck } from '@/db/queries';

export default function NewFolderRoute() {
  const { parentId } = useLocalSearchParams<{ parentId?: string }>();
  const router = useRouter();
  const [parentName, setParentName] = useState('Library');

  useEffect(() => {
    if (!parentId) {
      setParentName('Library');
      return;
    }
    (async () => {
      const deck = await getDeck(parentId);
      if (deck) setParentName(deck.name);
    })();
  }, [parentId]);

  return (
    <NewFolderOverlay
      visible
      parentId={parentId ?? null}
      parentName={parentName}
      onClose={() => router.back()}
    />
  );
}
```

- [ ] **Step 2: Update `_layout.tsx`**

In `app/_layout.tsx`, change the `folder/new` `<Stack.Screen>` line:

Before:
```tsx
<Stack.Screen name="folder/new" options={{ presentation: 'modal', headerShown: false }} />
```

After:
```tsx
<Stack.Screen
  name="folder/new"
  options={{ presentation: 'transparentModal', animation: 'fade', headerShown: false }}
/>
```

- [ ] **Step 3: Type-check**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 4: Commit**

```bash
git add app/folder/new.tsx app/_layout.tsx
git commit -m "feat(folder/new): render NewFolderOverlay via transparent modal route"
```

---

## Task 16: Rewrite import screen — full-screen, two-state, one page

**Files:**
- Modify: `app/import/index.tsx`
- Modify: `app/_layout.tsx`

- [ ] **Step 1: Replace import screen with the two-state design**

Replace the entire contents of `app/import/index.tsx`. Note: this file already exists with state for `fileUri` deep-linking, `targetParentId`, ConfirmModal for errors (from Task 13), etc. We're consolidating and restyling, keeping the same functional pieces.

```tsx
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronDown, FileUp, Folder, X } from 'lucide-react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { formatZodError, importMeadowDeck, parseMeadowJson, type MeadowPreview } from '@/lib/import/meadow';
import { importAnkiPreview, parseAnkiPackage, type AnkiPreview } from '@/lib/import/anki';
import type { AnyHref } from '@/lib/router';
import { DECK_COLORS, DECK_ICONS, type DeckIconName, isDeckIconName } from '@/lib/deckPresets';
import { DeckIcon } from '@/components/DeckIcon';
import { cardPreviewText } from '@/lib/cardText';
import { getDeckPath } from '@/db/queries';
import { MoveToSheet } from '@/components/library/MoveToSheet';
import { ConfirmModal } from '@/components/library/ConfirmModal';
import { BotanicalMotif } from '@/components/home/BotanicalMotif';
import { CornerVine } from '@/components/library/CornerVine';
import { DeckShape } from '@/components/library/DeckShape';
import { useRandomMotif } from '@/hooks/useRandomMotif';

async function readPickedAsset(asset: DocumentPicker.DocumentPickerAsset) {
  if (asset.file) return asset.file.text();
  if (asset.base64) {
    const binary = globalThis.atob?.(asset.base64);
    if (binary) return binary;
  }
  return FileSystem.readAsStringAsync(asset.uri);
}

function base64ToBytes(input: string): Uint8Array {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const clean = input.replace(/[^A-Za-z0-9+/=]/g, '');
  const bytes: number[] = [];
  for (let i = 0; i < clean.length; i += 4) {
    const a = chars.indexOf(clean[i] ?? 'A');
    const b = chars.indexOf(clean[i + 1] ?? 'A');
    const c = clean[i + 2] === '=' ? -1 : chars.indexOf(clean[i + 2] ?? 'A');
    const d = clean[i + 3] === '=' ? -1 : chars.indexOf(clean[i + 3] ?? 'A');
    if (a < 0 || b < 0) continue;
    bytes.push((a << 2) | (b >> 4));
    if (c >= 0) bytes.push(((b & 15) << 4) | (c >> 2));
    if (c >= 0 && d >= 0) bytes.push(((c & 3) << 6) | d);
  }
  return new Uint8Array(bytes);
}

async function readPickedAssetBytes(asset: DocumentPicker.DocumentPickerAsset): Promise<Uint8Array> {
  if (asset.file) return new Uint8Array(await asset.file.arrayBuffer());
  if (asset.base64) return base64ToBytes(asset.base64);
  const base64 = await FileSystem.readAsStringAsync(asset.uri, { encoding: FileSystem.EncodingType.Base64 });
  return base64ToBytes(base64);
}

type ImportPreview =
  | ({ source: 'meadow' } & MeadowPreview)
  | ({ source: 'anki' } & AnkiPreview);

export default function ImportDeck() {
  const { theme } = useTheme();
  const router = useRouter();
  const { fileUri, parentId: incomingParentId } = useLocalSearchParams<{ fileUri?: string; parentId?: string }>();

  const [pasteOpen, setPasteOpen] = useState(false);
  const [text, setText] = useState('');
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [previewName, setPreviewName] = useState<string | null>(null);
  const [deckName, setDeckName] = useState('');
  const [deckIcon, setDeckIcon] = useState<DeckIconName>(DECK_ICONS[0]!);
  const [deckColor, setDeckColor] = useState(DECK_COLORS[0]!);
  const [importing, setImporting] = useState(false);
  const [loadingFromUri, setLoadingFromUri] = useState(false);
  const handledUriRef = useRef<string | null>(null);
  const [targetParentId, setTargetParentId] = useState<string | null>(incomingParentId ?? null);
  const [targetParentName, setTargetParentName] = useState<string>('Library');
  const [moveSheetOpen, setMoveSheetOpen] = useState(false);
  const [samplesOpen, setSamplesOpen] = useState(false);
  const [errorAlert, setErrorAlert] = useState<{ title: string; body: string } | null>(null);

  const emptyMotif = useRandomMotif(['openingTulip', 'sprig', 'rosebud', 'lavender', 'lily', 'importGreeting']);
  const cornerMotif = useRandomMotif(['cornerVineA', 'cornerVineB', 'cornerFern', 'vine']);

  useEffect(() => {
    if (!targetParentId) {
      setTargetParentName('Library');
      return;
    }
    (async () => {
      const path = await getDeckPath(targetParentId);
      setTargetParentName(path[path.length - 1]?.name ?? 'Library');
    })();
  }, [targetParentId]);

  const loadPreview = (next: ImportPreview, name: string | null) => {
    setPreview(next);
    setPreviewName(name);
    setDeckName(next.deckName);
    setDeckIcon(isDeckIconName(next.deckIcon) ? next.deckIcon : DECK_ICONS[0]!);
    setDeckColor(DECK_COLORS.includes(next.deckColor) ? next.deckColor : DECK_COLORS[0]!);
  };

  useEffect(() => {
    if (!fileUri || handledUriRef.current === fileUri) return;
    handledUriRef.current = fileUri;
    let cancelled = false;
    (async () => {
      setLoadingFromUri(true);
      try {
        const lower = fileUri.toLowerCase();
        const fileName = decodeURIComponent(fileUri.split('/').pop() ?? 'imported.meadow');
        if (lower.endsWith('.apkg')) {
          const base64 = await FileSystem.readAsStringAsync(fileUri, { encoding: FileSystem.EncodingType.Base64 });
          const bytes = base64ToBytes(base64);
          const next = await parseAnkiPackage(bytes);
          if (cancelled) return;
          loadPreview({ ...next, source: 'anki' }, fileName);
        } else {
          const contents = await FileSystem.readAsStringAsync(fileUri);
          if (cancelled) return;
          setText(contents);
          const next = parseMeadowJson(contents);
          loadPreview({ ...next, source: 'meadow' }, fileName);
        }
        Haptics.selectionAsync();
      } catch (err) {
        if (!cancelled) {
          setPreview(null);
          setErrorAlert({ title: 'Could not read file', body: formatZodError(err) });
        }
      } finally {
        if (!cancelled) setLoadingFromUri(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fileUri]);

  const parseText = (value = text) => {
    try {
      const next = parseMeadowJson(value);
      loadPreview({ ...next, source: 'meadow' }, 'Pasted Meadow JSON');
      Haptics.selectionAsync();
      setPasteOpen(false);
    } catch (err) {
      setPreview(null);
      setErrorAlert({ title: 'Could not read file', body: formatZodError(err) });
    }
  };

  const pickFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/json', 'text/json', '*/*'],
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      if (!asset) return;
      if (asset.name.toLowerCase().endsWith('.apkg')) {
        const bytes = await readPickedAssetBytes(asset);
        const next = await parseAnkiPackage(bytes);
        setText('');
        loadPreview({ ...next, source: 'anki' }, asset.name);
        Haptics.selectionAsync();
        return;
      }
      const contents = await readPickedAsset(asset);
      setText(contents);
      const next = parseMeadowJson(contents);
      loadPreview({ ...next, source: 'meadow' }, asset.name);
      Haptics.selectionAsync();
    } catch (err) {
      setErrorAlert({ title: 'Could not read file', body: formatZodError(err) });
    }
  };

  const onImport = async () => {
    if (!preview || importing) return;
    setImporting(true);
    try {
      const overrides = {
        name: deckName.trim() || preview.deckName,
        icon: deckIcon,
        color: deckColor,
        parentId: targetParentId,
      };
      const result = preview.source === 'anki'
        ? await importAnkiPreview(preview, overrides)
        : await importMeadowDeck(preview.parsed, overrides);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace(`/deck/${result.deckId}` as AnyHref);
    } catch (err) {
      setErrorAlert({ title: 'Import failed', body: formatZodError(err) });
      setImporting(false);
    }
  };

  const resetPreview = () => {
    setPreview(null);
    setPreviewName(null);
    setDeckName('');
    setDeckIcon(DECK_ICONS[0]!);
    setDeckColor(DECK_COLORS[0]!);
    setImporting(false);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: theme.border }}>
        <Pressable
          onPress={() => router.back()}
          style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: theme.surfaceElevated, alignItems: 'center', justifyContent: 'center' }}
          accessibilityLabel="Close import"
        >
          <X size={18} color={theme.text} strokeWidth={1.8} />
        </Pressable>
        <Text style={{ fontFamily: theme.fonts.serifSemiBold, fontSize: 15, color: theme.text }}>Import</Text>
        <View style={{ width: 34 }} />
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
        <View style={{ paddingHorizontal: 20, paddingTop: 18, position: 'relative' }}>

          {loadingFromUri && !preview ? (
            <View style={{ paddingVertical: 60, alignItems: 'center' }}>
              <ActivityIndicator color={theme.accent} />
              <Text style={{ color: theme.textMuted, marginTop: 14, fontSize: 13 }}>Opening file…</Text>
            </View>
          ) : !preview ? (
            <View>
              <View style={{ alignItems: 'center', marginVertical: 18 }}>
                <BotanicalMotif kind={emptyMotif} size={88} opacity={0.92} />
              </View>
              <Text style={{ fontFamily: theme.fonts.serifSemiBold, fontSize: 28, lineHeight: 32, color: theme.text, textAlign: 'center', marginBottom: 6 }}>
                Import a deck.
              </Text>
              <Text style={{ color: theme.textMuted, fontSize: 13.5, lineHeight: 19, textAlign: 'center', marginBottom: 24 }}>
                Bring a Meadow file from Claude, or an Anki package.
              </Text>
              <Pressable
                onPress={pickFile}
                style={{ backgroundColor: theme.accent, borderRadius: 14, paddingVertical: 14, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 18 }}
              >
                <FileUp size={17} color={theme.bg} strokeWidth={2} />
                <Text style={{ color: theme.bg, fontWeight: '700', fontSize: 14 }}>Choose file</Text>
              </Pressable>
              <Pressable onPress={() => setPasteOpen(true)} style={{ alignSelf: 'center' }}>
                <Text style={{ color: theme.textMuted, fontSize: 12, textDecorationLine: 'underline' }}>Paste JSON instead</Text>
              </Pressable>
            </View>
          ) : (
            <View>
              <View style={{ alignItems: 'center', marginBottom: 14 }}>
                <DeckShape color={deckColor} emoji={deckIcon} size={56} />
              </View>
              <Text
                style={{ fontFamily: theme.fonts.serifSemiBold, fontSize: 22, color: theme.text, textAlign: 'center', marginBottom: 4, lineHeight: 26 }}
                numberOfLines={2}
              >
                {deckName.trim() || preview.deckName}
              </Text>
              <Text style={{ color: theme.textMuted, fontSize: 12, textAlign: 'center', marginBottom: 18 }}>
                {preview.cardCount} cards · {preview.byType.mcq} MCQ · {preview.byType.cloze} cloze · {preview.byType.basic} basic
              </Text>

              <Text style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.1, color: theme.textMuted, fontWeight: '700', marginBottom: 6 }}>
                Deck name
              </Text>
              <TextInput
                value={deckName}
                onChangeText={setDeckName}
                placeholder="Deck name"
                placeholderTextColor={theme.textTertiary}
                style={{
                  backgroundColor: theme.surface,
                  borderWidth: 1,
                  borderColor: theme.border,
                  borderRadius: 12,
                  paddingVertical: 11,
                  paddingHorizontal: 13,
                  fontSize: 14,
                  color: theme.text,
                  marginBottom: 12,
                }}
              />

              <Text style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.1, color: theme.textMuted, fontWeight: '700', marginBottom: 6 }}>
                Folder
              </Text>
              <Pressable
                onPress={() => setMoveSheetOpen(true)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 10,
                  backgroundColor: theme.surfaceElevated,
                  borderWidth: 1,
                  borderColor: theme.border,
                  borderRadius: 12,
                  paddingVertical: 11,
                  paddingHorizontal: 13,
                  marginBottom: 14,
                }}
              >
                <Folder size={15} color={theme.accent} strokeWidth={2} />
                <Text style={{ flex: 1, color: theme.text, fontSize: 14 }} numberOfLines={1}>
                  {targetParentName}
                </Text>
                <ChevronDown size={14} color={theme.textTertiary} />
              </Pressable>

              <Text style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.1, color: theme.textMuted, fontWeight: '700', marginBottom: 8 }}>
                Icon
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 14 }}>
                {DECK_ICONS.map((item) => (
                  <Pressable
                    key={item}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setDeckIcon(item);
                    }}
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 12,
                      backgroundColor: item === deckIcon ? deckColor : theme.surfaceElevated,
                      borderWidth: 1,
                      borderColor: item === deckIcon ? deckColor : theme.border,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <DeckIcon name={item} color={item === deckIcon ? theme.bg : deckColor} size={18} />
                  </Pressable>
                ))}
              </View>

              <Text style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.1, color: theme.textMuted, fontWeight: '700', marginBottom: 8 }}>
                Color
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginBottom: 18 }}>
                {DECK_COLORS.map((c) => (
                  <Pressable
                    key={c}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setDeckColor(c);
                    }}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 16,
                      backgroundColor: c,
                      borderWidth: c === deckColor ? 3 : 1,
                      borderColor: c === deckColor ? theme.text : theme.border,
                    }}
                  />
                ))}
              </View>

              <Pressable
                onPress={onImport}
                disabled={importing}
                style={{ backgroundColor: theme.accent, borderRadius: 13, paddingVertical: 13, alignItems: 'center', marginBottom: 12 }}
              >
                {importing ? (
                  <ActivityIndicator color={theme.bg} />
                ) : (
                  <Text style={{ color: theme.bg, fontWeight: '700', fontSize: 14 }}>Import deck</Text>
                )}
              </Pressable>

              <Pressable
                onPress={() => setSamplesOpen((o) => !o)}
                style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: theme.border, paddingVertical: 12 }}
              >
                <Text style={{ fontSize: 12.5, color: theme.textMuted }}>Sample cards ({Math.min(preview.cards.length, 5)})</Text>
                <Text style={{ color: theme.textTertiary, fontSize: 14 }}>{samplesOpen ? '▴' : '▾'}</Text>
              </Pressable>

              {samplesOpen && (
                <View style={{ gap: 10, paddingBottom: 8 }}>
                  {preview.cards.slice(0, 5).map((card, index) => {
                    const front = cardPreviewText(card.type === 'basic' ? card.front : card.type === 'cloze' ? card.clozeText : card.stem);
                    const back = cardPreviewText(card.type === 'basic' ? card.back : card.type === 'cloze' ? card.clozeExtra : card.explanation);
                    return (
                      <View key={`${card.type}-${index}`} style={{ paddingTop: 8, borderTopWidth: 1, borderTopColor: theme.border }}>
                        <Text style={{ color: theme.accent, fontSize: 10, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 }}>
                          {card.type}
                        </Text>
                        <Text style={{ color: theme.text, fontSize: 13, lineHeight: 18 }} numberOfLines={2}>{front}</Text>
                        {back && (
                          <Text style={{ color: theme.textMuted, fontSize: 12, lineHeight: 17, marginTop: 3 }} numberOfLines={2}>{back}</Text>
                        )}
                      </View>
                    );
                  })}
                </View>
              )}

              <Pressable onPress={resetPreview} style={{ alignSelf: 'center', marginTop: 16 }}>
                <Text style={{ color: theme.textMuted, fontSize: 12, textDecorationLine: 'underline' }}>Choose another file</Text>
              </Pressable>
            </View>
          )}
          <CornerVine motif={cornerMotif} size={64} opacity={0.16} />
        </View>
      </ScrollView>

      <Modal visible={moveSheetOpen} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setMoveSheetOpen(false)}>
        <MoveToSheet
          initialParentId={targetParentId}
          confirmLabel="Use this folder"
          onClose={() => setMoveSheetOpen(false)}
          onSelect={(parentId) => {
            setTargetParentId(parentId);
            setMoveSheetOpen(false);
          }}
        />
      </Modal>

      <Modal visible={pasteOpen} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setPasteOpen(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
          <View style={{ flex: 1, paddingHorizontal: 18, paddingTop: 14 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <Pressable
                onPress={() => setPasteOpen(false)}
                style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: theme.surfaceElevated, alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={18} color={theme.text} strokeWidth={1.8} />
              </Pressable>
              <Text style={{ fontFamily: theme.fonts.serifSemiBold, fontSize: 15, color: theme.text }}>Paste JSON</Text>
              <Pressable onPress={() => parseText()} disabled={text.trim().length === 0}>
                <Text style={{ color: text.trim().length === 0 ? theme.textTertiary : theme.accent, fontWeight: '700', fontSize: 14 }}>Preview</Text>
              </Pressable>
            </View>
            <TextInput
              value={text}
              onChangeText={setText}
              multiline
              autoCapitalize="none"
              autoCorrect={false}
              placeholder='{"version":1,"deck":{"name":"…"},"cards":[…]}'
              placeholderTextColor={theme.textTertiary}
              style={{
                flex: 1,
                backgroundColor: theme.surface,
                borderWidth: 1,
                borderColor: theme.border,
                borderRadius: 14,
                color: theme.text,
                fontSize: 13,
                lineHeight: 19,
                padding: 14,
                textAlignVertical: 'top',
              }}
            />
          </View>
        </SafeAreaView>
      </Modal>

      <ConfirmModal
        visible={!!errorAlert}
        title={errorAlert?.title ?? ''}
        body={errorAlert?.body}
        motif="wiltedBell"
        circleTone="warn"
        cornerMotif="cornerVineB"
        buttons={[{ label: 'OK', variant: 'primary', onPress: () => setErrorAlert(null) }]}
        onDismiss={() => setErrorAlert(null)}
      />
    </SafeAreaView>
  );
}
```

- [ ] **Step 2: Change route presentation in `_layout.tsx`**

In `app/_layout.tsx`, change the `import/index` line:

Before:
```tsx
<Stack.Screen name="import/index" options={{ presentation: 'modal', headerShown: false }} />
```

After:
```tsx
<Stack.Screen name="import/index" options={{ headerShown: false }} />
```

(Drops the modal presentation — import becomes a full push into the stack.)

- [ ] **Step 3: Type-check + tests**

Run: `npx tsc --noEmit`
Run: `npx jest --no-coverage`
Expected: both clean

- [ ] **Step 4: Commit**

```bash
git add app/import/index.tsx app/_layout.tsx
git commit -m "feat(import): full-screen two-state page, live deck preview, paste demoted to link"
```

---

## Task 17: Add import button to folder/[id] header

**Files:**
- Modify: `app/folder/[id].tsx`

- [ ] **Step 1: Add the import button to the renderHeader**

In `app/folder/[id].tsx`, locate the `renderHeader` function. The current header shows breadcrumb + folder title + "+ New folder" button. Change the right-side button cluster to include BOTH import and new-folder:

Find this block in `renderHeader`:

```tsx
        <Pressable
          onPress={openNewFolder}
          accessibilityLabel="Create folder"
          style={{ backgroundColor: theme.accentSoft, minHeight: 38, borderRadius: 13, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 5 }}
        >
          <FolderPlus size={14} color={theme.accent} strokeWidth={2} />
          <Text style={{ color: theme.accent, fontSize: 13, fontWeight: '700' }}>New folder</Text>
        </Pressable>
```

Replace it with a row containing import + new-folder buttons:

```tsx
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable
            onPress={openImport}
            accessibilityLabel="Import deck"
            style={{ width: 38, height: 38, borderRadius: 13, backgroundColor: theme.accent, alignItems: 'center', justifyContent: 'center' }}
          >
            <FileUp size={16} color={theme.bg} strokeWidth={2} />
          </Pressable>
          <Pressable
            onPress={openNewFolder}
            accessibilityLabel="Create folder"
            style={{ backgroundColor: theme.accentSoft, minHeight: 38, borderRadius: 13, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 5 }}
          >
            <FolderPlus size={14} color={theme.accent} strokeWidth={2} />
            <Text style={{ color: theme.accent, fontSize: 13, fontWeight: '700' }}>New folder</Text>
          </Pressable>
        </View>
```

`FileUp` and `openImport` are already imported and defined in this file from prior folder work.

- [ ] **Step 2: Add CornerVine to folder/[id] body**

Inside the outer `<View style={{ flex: 1, paddingHorizontal: 20, paddingBottom: 14 }}>`, at the bottom (last child before closing `</View>`), add:

```tsx
        <CornerVine motif="cornerVineB" size={64} opacity={0.16} />
```

Add the import at the top of the file:

```tsx
import { CornerVine } from '@/components/library/CornerVine';
```

Also ensure the outer `<View>` has `overflow: 'hidden'` (add `overflow: 'hidden'` to its style object).

- [ ] **Step 3: Type-check**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 4: Commit**

```bash
git add app/folder/[id].tsx
git commit -m "feat(folder/[id]): import button in header + corner vine"
```

---

## Task 18: Add CornerVine to home library list

**Files:**
- Modify: `app/index.tsx`

- [ ] **Step 1: Add corner vine to outer body**

In `app/index.tsx`, add import:

```tsx
import { CornerVine } from '@/components/library/CornerVine';
```

In the outer JSX, inside `<View style={{ flex: 1, paddingHorizontal: 20, paddingBottom: 18 }}>`, add `overflow: 'hidden'` to the style. Then add as the last child before the closing `</View>`:

```tsx
        <CornerVine motif="cornerVineA" size={64} opacity={0.16} />
```

- [ ] **Step 2: Type-check**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add app/index.tsx
git commit -m "feat(home): corner vine on library body"
```

---

## Task 19: Final verification

**Files:** none (verification)

- [ ] **Step 1: Type-check**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 2: Lint changed files**

Run: `npx eslint app/import/index.tsx 'app/folder/[id].tsx' 'app/folder/new.tsx' app/index.tsx app/study/[deckId].tsx app/deck/new.tsx app/card/new.tsx 'app/deck/[id].tsx' components/cards/BasicCard.tsx components/cards/ClozeCard.tsx components/home/GardenCard.tsx components/home/FolderRow.tsx components/home/DeckRow.tsx components/home/BotanicalMotif.tsx 'components/library/*.tsx' hooks/useRandomMotif.ts`
Expected: no errors

- [ ] **Step 3: Run all tests**

Run: `npx jest --no-coverage`
Expected: 54+ tests pass (same as folders bundle)

- [ ] **Step 4: Manual smoke test in Expo Go**

Run: `npx expo start --clear`

In Expo Go, verify:

- **Folder shapes**: each deck color renders a clean manila tab with a slightly darker tab
- **Deck shapes**: each deck color shows three stacked cards with a small subject glyph on the top card
- **Today card**: cosmos rosebud unchanged; new corner vine subtle in bottom-right
- **Library**: corner vines visible but not distracting; folder/deck distinct silhouettes
- **Long basic card content** (the cardiac-pressure card from Aleece's screenshot): card sizes to content, scrolls when content exceeds available area, rating buttons never occluded
- **Tap ••• on a deck/folder**: branded sheet opens, shows preview row, Move-to and Delete actions clearly distinct
- **Tap "+ New folder"**: centered overlay fades in, tap outside dismisses, Create succeeds and the new folder appears at top
- **Tap import (top-right)**: full-screen page pushes in (no slide-up); empty state shows random botanical + "Choose file" button + "Paste JSON instead" link
- **After file picked**: deck-stack preview appears; folder picker row works; sample cards collapsed by default; import button works
- **From inside a folder, tap import**: the folder is preselected as the target
- **Long-press a card front**: nothing weird (Pressable still works inside ScrollView)
- **All 7 confirm dialogs**: each shows the cream surface with a colored circle and the right motif; destructive actions in red; stacked layout for delete-deck

- [ ] **Step 5: Final commit (if any small fixes from smoke test)**

```bash
git add -A
git commit -m "fix(visual-polish): smoke-test tweaks"
```

---

## Self-review checklist (applied)

**Spec coverage:**
- §Folder icon → Tasks 1, 10
- §Deck icon → Tasks 2, 10, 11
- §Row action menu → Task 8, 14
- §New folder presentation → Tasks 6, 9, 15
- §Import flow → Task 16
- §Folder screen import button → Task 17
- §Branded alerts → Tasks 6, 7, 13
- §Card layout → Task 12
- §Corner-vine motifs → Tasks 5, 11, 17, 18
- §Asset pipeline → Task 3
- §useRandomMotif → Task 4

**Placeholder scan:** no TBD/TODO/"similar to" — every step shows the actual code/diff.

**Type consistency:** `ConfirmModal` API defined once in Task 7, consumed identically in Tasks 13 + 16. `RowActionSheet` API defined in Task 8, consumed in Task 14. `LibraryItem.kind` already exists (from folders bundle) so RowActionSheet's `kind` prop maps cleanly. `BotanicalMotifKind` extended in Task 3, used by Tasks 5, 7, 8, 9, 11, 13, 16, 17, 18. `useRandomMotif`'s pool type matches the extended motif union.

**Risk:** Lowest-risk first (new components in tasks 1-9), then swaps in 10-14, then most-disruptive rewrites (12 card layout, 16 import) — so we always have a green build to fall back to.
