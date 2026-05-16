import { Modal, Pressable, Keyboard, TouchableWithoutFeedback, View, type ViewStyle } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

interface Props {
  visible: boolean;
  onDismiss: () => void;
  children: React.ReactNode;
  dismissOnBackdropPress?: boolean;
  cardStyle?: ViewStyle;
}

export function CenteredOverlay({
  visible,
  onDismiss,
  children,
  dismissOnBackdropPress = true,
  cardStyle,
}: Props) {
  const { theme } = useTheme();
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onDismiss}>
      <Pressable
        onPress={() => {
          Keyboard.dismiss();
          if (dismissOnBackdropPress) onDismiss();
        }}
        style={{
          flex: 1,
          backgroundColor: 'rgba(33,26,19,0.36)',
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 18,
        }}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View
            style={[
              {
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
              },
              cardStyle,
            ]}
          >
            {children}
          </View>
        </TouchableWithoutFeedback>
      </Pressable>
    </Modal>
  );
}
