import { View, Text, Pressable } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { CenteredOverlay } from './CenteredOverlay';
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
    <CenteredOverlay visible={visible} onDismiss={onClose}>
      <Text
        style={{
          fontSize: 10,
          textTransform: 'uppercase',
          letterSpacing: 1.2,
          color: theme.textMuted,
          fontWeight: '700',
          marginBottom: 10,
        }}
      >
        {kind === 'folder' ? 'Folder actions' : 'Deck actions'}
      </Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 18 }}>
        {kind === 'folder' ? (
          <FolderShape color={color} size={36} />
        ) : (
          <DeckShape color={color} emoji={emoji} size={28} />
        )}
        <Text
          style={{ fontFamily: theme.fonts.serifSemiBold, fontSize: 20, color: theme.text, flex: 1 }}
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
      <CornerVine motif="cornerVineA" size={50} opacity={0.16} />
    </CenteredOverlay>
  );
}
