import { Pressable, Text, type PressableProps, type ViewStyle, type TextStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';

interface Props extends PressableProps {
  label: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'md' | 'sm';
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export function Button({ label, variant = 'primary', size = 'md', style, textStyle, onPress, disabled, ...rest }: Props) {
  const { theme } = useTheme();

  const bg = variant === 'primary' ? theme.accent : variant === 'secondary' ? 'transparent' : 'transparent';
  const borderColor = variant === 'secondary' ? theme.accent : 'transparent';
  const fg =
    variant === 'primary' ? theme.bg :
    variant === 'ghost' ? theme.textMuted :
    theme.text; // secondary
  const padV = size === 'sm' ? 8 : 12;
  const padH = size === 'sm' ? 14 : 18;

  return (
    <Pressable
      disabled={disabled}
      onPress={(e) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress?.(e);
      }}
      style={[
        {
          backgroundColor: bg,
          borderColor,
          borderWidth: variant === 'secondary' ? 1.5 : 0,
          borderRadius: 12,
          paddingVertical: padV,
          paddingHorizontal: padH,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.45 : 1,
        },
        style,
      ]}
      {...rest}
    >
      <Text style={[{ color: fg, fontSize: 14, fontWeight: '600', letterSpacing: 0.3 }, textStyle]}>{label}</Text>
    </Pressable>
  );
}
