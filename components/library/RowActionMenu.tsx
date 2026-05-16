import { Modal, View, Text, Pressable } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import * as Haptics from 'expo-haptics';

interface Action {
  label: string;
  onPress: () => void;
  destructive?: boolean;
}

interface Props {
  visible: boolean;
  title: string;
  actions: Action[];
  onClose: () => void;
}

export function RowActionMenu({ visible, title, actions, onClose }: Props) {
  const { theme } = useTheme();
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <Pressable onPress={onClose} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.32)', justifyContent: 'flex-end' }}>
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={{
            backgroundColor: theme.bg,
            borderTopLeftRadius: 22,
            borderTopRightRadius: 22,
            padding: 18,
            paddingBottom: 32,
          }}
        >
          <View style={{ width: 36, height: 4, backgroundColor: theme.border, borderRadius: 2, alignSelf: 'center', marginBottom: 14 }} />
          <Text style={{ fontFamily: theme.fonts.serifSemiBold, fontSize: 16, color: theme.text, marginBottom: 12 }} numberOfLines={1}>
            {title}
          </Text>
          {actions.map((a, i) => (
            <Pressable
              key={i}
              onPress={() => {
                Haptics.selectionAsync();
                onClose();
                a.onPress();
              }}
              style={{
                paddingVertical: 14,
                borderTopWidth: 1,
                borderTopColor: theme.border,
              }}
            >
              <Text style={{ fontSize: 15, color: a.destructive ? theme.error : theme.text, fontWeight: a.destructive ? '700' : '500' }}>
                {a.label}
              </Text>
            </Pressable>
          ))}
        </Pressable>
      </Pressable>
    </Modal>
  );
}
