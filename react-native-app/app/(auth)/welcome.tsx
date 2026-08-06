import { View, Text, Pressable, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 items-center justify-center px-8">
        {/* Logo/Mascot */}
        <View className="w-40 h-40 bg-primary rounded-full items-center justify-center mb-8">
          <Text className="text-6xl">🦉</Text>
        </View>

        {/* Title */}
        <Text className="text-text-primary text-4xl font-bold mb-2">
          OpenLingo
        </Text>
        <Text className="text-text-secondary text-lg text-center mb-12">
          Learn languages for free, forever.
        </Text>

        {/* Buttons */}
        <Pressable
          onPress={() => router.push('/(auth)/register')}
          className="w-full bg-primary rounded-2xl py-4 mb-4"
        >
          <Text className="text-center text-white font-bold text-lg">
            GET STARTED
          </Text>
        </Pressable>

        <Pressable
          onPress={() => router.push('/(auth)/login')}
          className="w-full border-2 border-primary rounded-2xl py-4"
        >
          <Text className="text-center text-primary font-bold text-lg">
            I ALREADY HAVE AN ACCOUNT
          </Text>
        </Pressable>
      </View>

      {/* Footer */}
      <View className="px-8 pb-4">
        <Text className="text-text-muted text-center text-sm">
          By continuing, you agree to our Terms of Service and Privacy Policy
        </Text>
      </View>
    </SafeAreaView>
  );
}
