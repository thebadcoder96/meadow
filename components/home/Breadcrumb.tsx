import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { AnyHref } from '@/lib/router';

interface Crumb {
  id: string | null;
  name: string;
}

interface Props {
  path: Crumb[];
}

export function Breadcrumb({ path }: Props) {
  const { theme } = useTheme();
  const router = useRouter();
  if (path.length === 0) return null;

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', marginBottom: 6 }}>
      {path.map((crumb, idx) => {
        const isLast = idx === path.length - 1;
        const Wrapper: any = isLast ? View : Pressable;
        return (
          <View key={crumb.id ?? 'root'} style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Wrapper
              onPress={
                !isLast
                  ? () => {
                      router.push((crumb.id == null ? '/' : `/folder/${crumb.id}`) as AnyHref);
                    }
                  : undefined
              }
            >
              <Text
                style={{
                  fontSize: 11,
                  color: isLast ? theme.text : theme.accent,
                  fontWeight: isLast ? '600' : '700',
                  textTransform: 'uppercase',
                  letterSpacing: 0.6,
                }}
              >
                {crumb.name}
              </Text>
            </Wrapper>
            {!isLast && (
              <ChevronRight size={11} color={theme.textTertiary} style={{ marginHorizontal: 4 }} />
            )}
          </View>
        );
      })}
    </View>
  );
}
