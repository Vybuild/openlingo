import { Redirect } from 'expo-router';
import { useAuthStore } from '@/stores/auth-store';
import { View, ActivityIndicator } from 'react-native';

export default function Index() {
  const { isAuthenticated, isLoading } = useAuthStore();

  if (isLoading) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator size="large" color="#58CC02" />
      </View>
    );
  }

  if (isAuthenticated) {
    return <Redirect href="/(tabs)/learn" />;
  }

  return <Redirect href="/(auth)/welcome" />;
}
