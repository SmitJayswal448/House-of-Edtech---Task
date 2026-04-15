import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming, 
  withSpring 
} from 'react-native-reanimated';
import { useNetwork } from '../../hooks/useNetwork';

export const OfflineBanner = () => {
  const { isOnline } = useNetwork();
  const translateY = useSharedValue(-100);

  useEffect(() => {
    if (!isOnline) {
      translateY.value = withSpring(0);
    } else {
      translateY.value = withTiming(-100);
    }
  }, [isOnline]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
    };
  });

  return (
    <Animated.View 
      style={animatedStyle}
      className="absolute top-0 left-0 right-0 bg-error z-50 pt-12 pb-2 px-4 flex-row justify-center items-center shadow-lg"
    >
      <Text className="text-white font-medium text-sm">
        No internet connection — viewing cached content
      </Text>
    </Animated.View>
  );
};
