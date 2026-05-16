import { Modal, View, Pressable } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

interface Props {
  visible: boolean;
  onDismiss: () => void;
  children: React.ReactNode;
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
            shadowOpacity: 0.3,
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
