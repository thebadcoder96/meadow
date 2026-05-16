import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Play } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { AnyHref } from '@/lib/router';
import { BotanicalMotif, type BotanicalMotifKind } from './BotanicalMotif';
import { DeckIcon } from '@/components/DeckIcon';
import * as Haptics from 'expo-haptics';

export interface TodayDeck {
  id: string;
  name: string;
  emoji: string | null;
  color: string;
  dueCount: number;
  newCount: number;
  inProgress: boolean;
  crumb?: string[];
}

interface Props {
  totalDue: number;
  newCount: number;
  reviewCount: number;
  estimatedMinutes: number;
  todayDecks: TodayDeck[];
  deckCount: number;
}

function getTodayState(totalDue: number, newCount: number, reviewCount: number, estimatedMinutes: number) {
  if (totalDue === 0) {
    return {
      title: 'Nothing due.',
      subtitle: 'Rest your brain. Go drink water.',
      flower: 'todayRestCosmos' as BotanicalMotifKind,
      flowerSize: 148,
      flowerOpacity: 0.82,
    };
  }

  if (reviewCount > newCount && reviewCount >= 12) {
    return {
      title: 'Review garden.',
      subtitle: `${reviewCount} reviews waiting. Start with the familiar ones.`,
      flower: 'daisy' as BotanicalMotifKind,
      flowerSize: 146,
      flowerOpacity: 0.78,
    };
  }

  if (totalDue <= 12) {
    return {
      title: 'Tiny stack today.',
      subtitle: `${totalDue} cards waiting. One gentle pass, then breathe.`,
      flower: 'lavender' as BotanicalMotifKind,
      flowerSize: 150,
      flowerOpacity: 0.88,
    };
  }

  if (totalDue <= 35) {
    return {
      title: 'Steady stack today.',
      subtitle: `${totalDue} cards waiting. Small steps, clean focus.`,
      flower: 'rosebud' as BotanicalMotifKind,
      flowerSize: 144,
      flowerOpacity: 0.78,
    };
  }

  if (totalDue <= 70) {
    return {
      title: 'Big meadow day.',
      subtitle: `${totalDue} cards, about ${estimatedMinutes} minutes. Take it one row at a time.`,
      flower: 'lily' as BotanicalMotifKind,
      flowerSize: 148,
      flowerOpacity: 0.76,
    };
  }

  return {
    title: 'Heavy lift today.',
    subtitle: `${totalDue} cards waiting. Start soft, then keep moving.`,
    flower: 'forgetMeNot' as BotanicalMotifKind,
    flowerSize: 144,
    flowerOpacity: 0.78,
  };
}

function hexToTint(hex: string, alpha: number) {
  const value = hex.replace('#', '');
  if (value.length !== 6) return `rgba(85, 120, 93, ${alpha})`;
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function TodayDeckRow({ deck, isLast }: { deck: TodayDeck; isLast: boolean }) {
  const { theme } = useTheme();
  const router = useRouter();
  const label = deck.inProgress ? 'Resume' : 'Start';
  const counts =
    deck.newCount > 0 && deck.dueCount > 0
      ? `${deck.newCount} new · ${deck.dueCount} review`
      : deck.newCount > 0
        ? `${deck.newCount} new`
        : `${deck.dueCount} review`;
  const crumbDisplay = deck.crumb && deck.crumb.length > 0 ? deck.crumb.slice(-2).join(' · ') : null;
  const detail = crumbDisplay ? `${crumbDisplay}  ·  ${counts}` : counts;

  const onPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push(`/study/${deck.id}` as AnyHref);
  };

  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={`${label} ${deck.name}`}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 11,
        paddingVertical: 11,
        borderTopWidth: 1,
        borderTopColor: theme.border,
        marginBottom: isLast ? 0 : 0,
      }}
    >
      <View
        style={{
          width: 34,
          height: 34,
          borderRadius: 11,
          backgroundColor: hexToTint(deck.color, 0.16),
          borderWidth: 1,
          borderColor: hexToTint(deck.color, 0.34),
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <DeckIcon name={deck.emoji} color={deck.color} size={16} />
      </View>

      <View style={{ flex: 1, minWidth: 0 }}>
        <Text
          style={{ fontFamily: theme.fonts.serifMedium, fontSize: 15, color: theme.text }}
          numberOfLines={1}
        >
          {deck.name}
        </Text>
        <Text style={{ fontSize: 11.5, color: theme.textMuted, marginTop: 2 }} numberOfLines={1}>{detail}</Text>
      </View>

      <View
        style={{
          backgroundColor: theme.accent,
          borderRadius: 10,
          paddingVertical: 7,
          paddingHorizontal: 11,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 5,
        }}
      >
        <Play size={11} color={theme.bg} fill={theme.bg} />
        <Text style={{ color: theme.bg, fontSize: 12, fontWeight: '700' }}>{label}</Text>
      </View>
    </Pressable>
  );
}

export function GardenCard({ totalDue, newCount, reviewCount, estimatedMinutes, todayDecks, deckCount }: Props) {
  const { theme } = useTheme();
  const today = getTodayState(totalDue, newCount, reviewCount, estimatedMinutes);
  const hasCards = totalDue > 0;
  const deckLabel = todayDecks.length === 1 ? 'deck' : 'decks';
  const subline = `${todayDecks.length} ${deckLabel} · ~${estimatedMinutes} min`;

  return (
    <View
      style={{
        backgroundColor: theme.surface,
        borderRadius: 22,
        padding: 18,
        marginTop: 10,
        marginBottom: 18,
        minHeight: 188,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: theme.border,
      }}
    >
      <View style={{ position: 'absolute', right: -18, top: 34 }}>
        <BotanicalMotif kind={today.flower} size={today.flowerSize} opacity={today.flowerOpacity} />
      </View>

      <View style={{ maxWidth: '72%', minHeight: hasCards ? 160 : undefined }}>
        <Text
          style={{
            fontSize: 11,
            textTransform: 'uppercase',
            letterSpacing: 1.4,
            color: theme.textMuted,
            fontWeight: '700',
            marginBottom: 8,
          }}
        >
          Today
        </Text>
        <Text
          style={{
            fontFamily: theme.fonts.serifSemiBold,
            fontSize: 31,
            lineHeight: 34,
            color: theme.text,
            marginBottom: 8,
          }}
        >
          {today.title}
        </Text>
        <Text style={{ fontSize: 13, color: theme.textMuted, lineHeight: 20 }}>{today.subtitle}</Text>
        {hasCards && (
          <Text style={{ fontSize: 12, color: theme.textTertiary, fontWeight: '600', marginTop: 14 }}>
            {subline}
          </Text>
        )}
      </View>

      {hasCards ? (
        <View style={{ marginTop: 4 }}>
          {todayDecks.map((deck, idx) => (
            <TodayDeckRow key={deck.id} deck={deck} isLast={idx === todayDecks.length - 1} />
          ))}
        </View>
      ) : (
        <Text style={{ color: theme.textMuted, fontSize: 12.5, lineHeight: 18, marginTop: 18 }}>
          {deckCount > 0 ? 'Open a deck anytime to practice all cards.' : 'Create a deck or import a Meadow file to begin.'}
        </Text>
      )}
    </View>
  );
}
