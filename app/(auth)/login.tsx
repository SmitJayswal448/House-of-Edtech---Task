import React from 'react';
import { Alert, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import * as LocalAuthentication from 'expo-local-authentication';
import { Link, useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '../../src/components/ui/Button';
import { storage } from '../../src/services/storage';
import { useAuthStore } from '../../src/store/authStore';

const loginSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const { login, isLoading, error: authError, clearError } = useAuthStore();
  const [showPassword, setShowPassword] = React.useState(false);
  const router = useRouter();

  React.useEffect(() => {
    return () => clearError();
  }, []);




  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginForm) => {
    try {
      await login(data);
      router.replace('/(tabs)');
    } catch (e) {
      // Error is handled in store
    }
  };

  const handleBiometricAuth = async () => {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      if (!compatible) return;

      const enrolled = await LocalAuthentication.isEnrolledAsync();
      if (!enrolled) return;

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Sign in with Biometrics',
      });

      if (result.success) {
        const tokens = await storage.getTokens();
        if (tokens) {
          router.replace('/(tabs)');
        } else {
          Alert.alert('No session found', 'Please sign in with password first.');
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-background"
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View className="flex-1 justify-center px-8 py-12">
          <View className="mb-10 items-center">
            <Image
              source={require('../../assets/images/logo.png')}
              className="w-24 h-24 mb-4"
              resizeMode="contain"
            />
            <Text className="text-3xl font-bold text-textPrimary">LearnFlow</Text>
            <Text className="text-textMuted mt-2">Welcome back, learner!</Text>
          </View>

          <View className="space-y-4">
            <View>
              <Text className="text-textPrimary font-semibold mb-2 ml-1">Username</Text>
              <Controller
                control={control}
                name="username"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    className={`bg-surface border ${errors.username ? 'border-error' : 'border-border'} rounded-2xl px-4 py-4 text-textPrimary`}
                    placeholder="Enter your username"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    autoCapitalize="none"
                  />
                )}
              />
              {errors.username && (
                <Text className="text-error text-xs mt-1 ml-1">{errors.username.message}</Text>
              )}
            </View>

            <View className="mt-4">
              <Text className="text-textPrimary font-semibold mb-2 ml-1">Password</Text>
              <View className="relative">
                <Controller
                  control={control}
                  name="password"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      className={`bg-surface border ${errors.password ? 'border-error' : 'border-border'} rounded-2xl px-4 py-4 text-textPrimary pr-12`}
                      placeholder="••••••••"
                      secureTextEntry={!showPassword}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                    />
                  )}
                />
                <Pressable
                  className="absolute right-4 top-4"
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Ionicons
                    name={showPassword ? 'eye-off' : 'eye'}
                    size={24}
                    color="#8E8EA0"
                  />
                </Pressable>
              </View>
              {errors.password && (
                <Text className="text-error text-xs mt-1 ml-1">{errors.password.message}</Text>
              )}
            </View>

            <Pressable className="items-end mt-2">
              <Text className="text-primary font-medium">Forgot Password?</Text>
            </Pressable>

            {authError && (
              <View className="bg-error/10 p-4 rounded-2xl mt-4 border border-error/20">
                <Text className="text-error text-sm text-center">{authError}</Text>
              </View>
            )}

            <Button
              title="Sign In"
              onPress={handleSubmit(onSubmit)}
              isLoading={isLoading}
              className="mt-8"
            />

            {Platform.OS !== 'ios' && (
              <Pressable
                onPress={handleBiometricAuth}
                className="mt-4 flex-row items-center justify-center py-2"
              >
                <Ionicons name="finger-print" size={32} color="#7C6FF7" />
                <Text className="text-primary font-medium ml-2">Quick Sign-in</Text>
              </Pressable>
            )}

          </View>

          <View className="flex-row justify-center mt-10">
            <Text className="text-textMuted">Don't have an account? </Text>
            <Link href="/(auth)/register" asChild>
              <Pressable>
                <Text className="text-primary font-bold">Register</Text>
              </Pressable>
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
