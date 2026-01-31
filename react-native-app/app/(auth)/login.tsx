import { View, Text, TextInput, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/stores/auth-store';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const router = useRouter();
  const { login, isLoading, error } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginForm) => {
    const success = await login(data.email, data.password);
    if (success) {
      router.replace('/(tabs)/learn');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Back Button */}
      <Pressable
        onPress={() => router.back()}
        className="px-4 py-2"
      >
        <Ionicons name="arrow-back" size={28} color="#FFFFFF" />
      </Pressable>

      <View className="flex-1 px-8 pt-8">
        <Text className="text-text-primary text-3xl font-bold mb-2">
          Welcome back!
        </Text>
        <Text className="text-text-secondary mb-8">
          Sign in to continue learning
        </Text>

        {/* Error Message */}
        {error && (
          <View className="bg-danger/20 rounded-xl p-4 mb-6">
            <Text className="text-danger">{error}</Text>
          </View>
        )}

        {/* Email Input */}
        <View className="mb-4">
          <Text className="text-text-secondary mb-2">Email</Text>
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                className="bg-surface rounded-xl px-4 py-4 text-text-primary"
                placeholder="your@email.com"
                placeholderTextColor="#777777"
                keyboardType="email-address"
                autoCapitalize="none"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
              />
            )}
          />
          {errors.email && (
            <Text className="text-danger text-sm mt-1">{errors.email.message}</Text>
          )}
        </View>

        {/* Password Input */}
        <View className="mb-6">
          <Text className="text-text-secondary mb-2">Password</Text>
          <View className="relative">
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  className="bg-surface rounded-xl px-4 py-4 text-text-primary pr-12"
                  placeholder="••••••••"
                  placeholderTextColor="#777777"
                  secureTextEntry={!showPassword}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                />
              )}
            />
            <Pressable
              onPress={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-4"
            >
              <Ionicons
                name={showPassword ? 'eye-off' : 'eye'}
                size={24}
                color="#777777"
              />
            </Pressable>
          </View>
          {errors.password && (
            <Text className="text-danger text-sm mt-1">{errors.password.message}</Text>
          )}
        </View>

        {/* Login Button */}
        <Pressable
          onPress={handleSubmit(onSubmit)}
          disabled={isLoading}
          className={`bg-primary rounded-2xl py-4 mb-4 ${isLoading ? 'opacity-70' : ''}`}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text className="text-center text-white font-bold text-lg">
              LOG IN
            </Text>
          )}
        </Pressable>

        {/* Forgot Password */}
        <Pressable className="mb-8">
          <Text className="text-secondary text-center">
            Forgot your password?
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
