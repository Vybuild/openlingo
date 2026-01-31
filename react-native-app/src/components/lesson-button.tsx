import { View, Text, Pressable, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

interface LessonButtonProps {
  lessonNumber: number;
  isLocked: boolean;
  isCompleted: boolean;
  isCurrent: boolean;
  onPress: () => void;
  style?: ViewStyle;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function LessonButton({
  lessonNumber,
  isLocked,
  isCompleted,
  isCurrent,
  onPress,
  style,
}: LessonButtonProps) {
  const backgroundColor = isLocked 
    ? '#37464F' 
    : isCompleted 
      ? '#58CC02' 
      : isCurrent 
        ? '#1CB0F6' 
        : '#37464F';

  const borderColor = isCurrent ? '#0D8DC7' : 'transparent';
  const iconColor = isLocked ? '#777777' : '#FFFFFF';

  return (
    <AnimatedPressable
      onPress={onPress}
      disabled={isLocked}
      className={`w-16 h-16 rounded-full items-center justify-center border-4 ${
        isLocked ? 'opacity-60' : ''
      }`}
      style={[
        {
          backgroundColor,
          borderColor,
          shadowColor: backgroundColor,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: isLocked ? 0 : 0.3,
          shadowRadius: 8,
          elevation: isLocked ? 0 : 8,
        },
        style,
      ]}
    >
      {isLocked ? (
        <Ionicons name="lock-closed" size={24} color={iconColor} />
      ) : isCompleted ? (
        <Ionicons name="checkmark" size={28} color={iconColor} />
      ) : (
        <Ionicons name="star" size={24} color={iconColor} />
      )}
    </AnimatedPressable>
  );
}
