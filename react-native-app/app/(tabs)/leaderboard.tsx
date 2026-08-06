import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLeaderboard } from '@/hooks/use-leaderboard';
import { Ionicons } from '@expo/vector-icons';

export default function LeaderboardScreen() {
  const { data: leaderboard, isLoading } = useLeaderboard();

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="px-6 py-4">
        <Text className="text-text-primary text-2xl font-bold">
          Leaderboard
        </Text>
      </View>

      <ScrollView className="flex-1 px-4">
        {isLoading ? (
          <Text className="text-text-secondary text-center py-8">Loading...</Text>
        ) : (
          leaderboard?.map((user, index) => (
            <View
              key={user.id}
              className="flex-row items-center bg-surface rounded-xl p-4 mb-3"
            >
              {/* Rank */}
              <View className="w-10 items-center">
                {index < 3 ? (
                  <Ionicons
                    name="medal"
                    size={24}
                    color={
                      index === 0 ? '#FFD700' : index === 1 ? '#C0C0C0' : '#CD7F32'
                    }
                  />
                ) : (
                  <Text className="text-text-secondary font-bold">
                    {index + 1}
                  </Text>
                )}
              </View>

              {/* Avatar & Name */}
              <View className="flex-1 ml-3">
                <Text className="text-text-primary font-semibold">
                  {user.displayName}
                </Text>
                <Text className="text-text-muted text-sm">
                  {user.currentStreak} day streak 🔥
                </Text>
              </View>

              {/* XP */}
              <Text className="text-gold font-bold">
                {user.totalXp.toLocaleString()} XP
              </Text>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
