import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PracticeScreen() {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 items-center justify-center px-6">
        <Text className="text-text-primary text-2xl font-bold mb-4">
          Practice
        </Text>
        <Text className="text-text-secondary text-center">
          Review your learned material with spaced repetition practice sessions.
        </Text>
      </View>
    </SafeAreaView>
  );
}
