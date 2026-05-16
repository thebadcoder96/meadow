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
