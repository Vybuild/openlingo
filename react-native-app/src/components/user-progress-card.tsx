import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface UserProgressCardProps {
  progress: {
    hearts: number;
    points: number;
    currentStreak: number;
    dailyXp: number;
    dailyGoalXp: number;
  } | null | undefined;
}

export function UserProgressCard({ progress }: UserProgressCardProps) {
  if (!progress) return null;

  const dailyProgress = Math.min((progress.dailyXp / progress.dailyGoalXp) * 100, 100);

  return (
    <View className="px-4 py-4">
      <View className="flex-row justify-between items-center">
        {/* Hearts */}
        <View className="flex-row items-center">
          <Ionicons name="heart" size={24} color="#FF4B4B" />
          <Text className="text-text-primary font-bold ml-1">
            {progress.hearts}
          </Text>
        </View>

        {/* Streak */}
        <View className="flex-row items-center">
          <Text className="text-2xl">🔥</Text>
          <Text className="text-text-primary font-bold ml-1">
            {progress.currentStreak}
          </Text>
        </View>

        {/* XP */}
        <View className="flex-row items-center">
          <Ionicons name="flash" size={24} color="#FFC800" />
          <Text className="text-text-primary font-bold ml-1">
            {progress.points.toLocaleString()}
          </Text>
        </View>
      </View>

      {/* Daily Goal Progress */}
      <View className="mt-3">
        <View className="flex-row justify-between mb-1">
          <Text className="text-text-secondary text-sm">
            Daily Goal
          </Text>
          <Text className="text-text-secondary text-sm">
            {progress.dailyXp}/{progress.dailyGoalXp} XP
          </Text>
        </View>
        <View className="h-2 bg-surface rounded-full overflow-hidden">
          <View
            className="h-full bg-primary rounded-full"
            style={{ width: `${dailyProgress}%` }}
          />
        </View>
      </View>
    </View>
  );
}
