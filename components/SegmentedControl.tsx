import { View, Pressable, Text } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import * as Haptics from 'expo-haptics';

interface Props<T extends string> {
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (v: T) => void;
}

export function SegmentedControl<T extends string>({ value, options, onChange }: Props<T>) {
  const { theme } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: theme.accentSoft,
        borderRadius: 10,
        padding: 3,
      }}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => {
              Haptics.selectionAsync();
              onChange(opt.value);
            }}
            style={{
              flex: 1,
              paddingVertical: 7,
              paddingHorizontal: 4,
              borderRadius: 8,
              backgroundColor: active ? theme.bg : 'transparent',
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 13, fontWeight: active ? '600' : '500', color: active ? theme.text : theme.textMuted }}>
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
