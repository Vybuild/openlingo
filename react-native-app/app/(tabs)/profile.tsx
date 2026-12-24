import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/stores/auth-store';
import { useUserProgress } from '@/hooks/use-user-progress';
import { Ionicons } from '@expo/vector-icons';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { data: progress } = useUserProgress();

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/welcome');
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 px-6 py-4">
        {/* Profile Header */}
        <View className="items-center mb-8">
          <View className="w-24 h-24 rounded-full bg-primary items-center justify-center mb-4">
            <Text className="text-4xl font-bold text-white">
              {user?.displayName?.[0]?.toUpperCase() || '?'}
            </Text>
          </View>
          <Text className="text-text-primary text-xl font-bold">
            {user?.displayName || 'User'}
          </Text>
          <Text className="text-text-secondary">
            {user?.email}
          </Text>
        </View>

        {/* Stats */}
        <View className="flex-row justify-around mb-8">
          <View className="items-center">
            <Text className="text-gold text-2xl font-bold">
              {progress?.points?.toLocaleString() || 0}
            </Text>
            <Text className="text-text-secondary">Total XP</Text>
          </View>
          <View className="items-center">
            <Text className="text-primary text-2xl font-bold">
              {progress?.currentStreak || 0}
            </Text>
            <Text className="text-text-secondary">Day Streak</Text>
          </View>
          <View className="items-center">
            <Text className="text-secondary text-2xl font-bold">
              {progress?.longestStreak || 0}
            </Text>
            <Text className="text-text-secondary">Best Streak</Text>
          </View>
        </View>

        {/* Menu Items */}
        <View className="bg-surface rounded-xl overflow-hidden mb-6">
          <MenuItem
            icon="settings-outline"
            label="Settings"
            onPress={() => {}}
          />
          <MenuItem
            icon="notifications-outline"
            label="Notifications"
            onPress={() => {}}
          />
          <MenuItem
            icon="help-circle-outline"
            label="Help & Support"
            onPress={() => {}}
          />
          <MenuItem
            icon="information-circle-outline"
            label="About"
            onPress={() => {}}
            isLast
          />
        </View>

        {/* Logout Button */}
        <Pressable
          onPress={handleLogout}
          className="bg-danger/20 rounded-xl py-4 items-center"
        >
          <Text className="text-danger font-semibold">Log Out</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function MenuItem({
  icon,
  label,
  onPress,
  isLast = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  isLast?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      className={`flex-row items-center px-4 py-4 ${!isLast ? 'border-b border-surface-light' : ''}`}
    >
      <Ionicons name={icon} size={24} color="#AFAFAF" />
      <Text className="flex-1 text-text-primary ml-3">{label}</Text>
      <Ionicons name="chevron-forward" size={20} color="#777777" />
    </Pressable>
  );
}
