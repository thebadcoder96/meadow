import { useEffect, useState } from 'react';
import { Image, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

const VINE_SOURCE = require('@/assets/botanical-progress-vine.png');

interface Props {
  current: number;
  total: number;
}

export function BotanicalProgressRail({ current, total }: Props) {
  const [width, setWidth] = useState(0);
  const progress = total > 0 ? Math.min(1, Math.max(0, current / total)) : 0;
  const animatedProgress = useSharedValue(progress);

  useEffect(() => {
    animatedProgress.value = withTiming(progress, { duration: 420 });
  }, [animatedProgress, progress]);

  const fillStyle = useAnimatedStyle(() => ({
    width: width * animatedProgress.value,
  }));

  return (
    <View
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={{ width: '82%', alignSelf: 'center', height: 32, justifyContent: 'center', overflow: 'hidden' }}
      accessibilityLabel={`Study progress ${current} of ${total}`}
    >
      {width > 0 && (
        <>
          <Image
            source={VINE_SOURCE}
            style={{ position: 'absolute', left: 0, width, height: 28, opacity: 0.18 }}
            resizeMode="stretch"
          />
          <Animated.View style={[{ position: 'absolute', left: 0, height: 28, overflow: 'hidden' }, fillStyle]}>
            <Image source={VINE_SOURCE} style={{ width, height: 28 }} resizeMode="stretch" />
          </Animated.View>
        </>
      )}
      {width === 0 && (
        <Image
          source={VINE_SOURCE}
          style={{ width: '100%', height: 28, opacity: 0.18 }}
          resizeMode="stretch"
        />
      )}
    </View>
  );
}
