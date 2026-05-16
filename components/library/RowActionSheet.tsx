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
