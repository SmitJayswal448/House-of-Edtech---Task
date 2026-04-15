import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Pressable, KeyboardAvoidingView, Platform, ScrollView, Image } from 'react-native';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Link, useRouter } from 'expo-router';
import { useAuthStore } from '../../src/store/authStore';
import { Button } from '../../src/components/ui/Button';
import { Ionicons } from '@expo/vector-icons';

const registerSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters').regex(/^[a-z0-9_]+$/, 'Lowercase alphanumeric only'),
  email: z.string().email('Invalid email address'),

  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterScreen() {
  const { register, isLoading, error: authError, clearError } = useAuthStore();
  const [showPassword, setShowPassword] = React.useState(false);

  const router = useRouter();

  React.useEffect(() => {
    return () => clearError();
  }, []);



  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: RegisterForm) => {
    try {
      await register(data);
      router.replace('/(tabs)');
    } catch (e) {
      // Error handled in store
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-background"
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View className="flex-1 justify-center px-8 py-12">
          <View className="mb-8 items-center">
            <Image 
              source={require('../../assets/images/logo.png')} 
              className="w-20 h-20 mb-4"
              resizeMode="contain"
            />
            <Text className="text-3xl font-bold text-textPrimary">Create Account</Text>
            <Text className="text-textMuted mt-2">Join LearnFlow today</Text>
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
                    placeholder="Enter username"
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
              <Text className="text-textPrimary font-semibold mb-2 ml-1">Email</Text>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    className={`bg-surface border ${errors.email ? 'border-error' : 'border-border'} rounded-2xl px-4 py-4 text-textPrimary`}
                    placeholder="example@mail.com"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
                )}
              />
              {errors.email && (
                <Text className="text-error text-xs mt-1 ml-1">{errors.email.message}</Text>
              )}
            </View>

            <View className="mt-4">
              <Text className="text-textPrimary font-semibold mb-2 ml-1">Password</Text>
              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    className={`bg-surface border ${errors.password ? 'border-error' : 'border-border'} rounded-2xl px-4 py-4 text-textPrimary`}
                    placeholder="••••••••"
                    secureTextEntry={!showPassword}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                  />
                )}
              />
              {errors.password && (
                <Text className="text-error text-xs mt-1 ml-1">{errors.password.message}</Text>
              )}
            </View>

            <View className="mt-4">
              <Text className="text-textPrimary font-semibold mb-2 ml-1">Confirm Password</Text>
              <Controller
                control={control}
                name="confirmPassword"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    className={`bg-surface border ${errors.confirmPassword ? 'border-error' : 'border-border'} rounded-2xl px-4 py-4 text-textPrimary`}
                    placeholder="••••••••"
                    secureTextEntry={!showPassword}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                  />
                )}
              />
              {errors.confirmPassword && (
                <Text className="text-error text-xs mt-1 ml-1">{errors.confirmPassword.message}</Text>
              )}
            </View>

            {authError && (
              <View className="bg-error/10 p-4 rounded-2xl mt-4 border border-error/20">
                <Text className="text-error text-sm text-center">{authError}</Text>
              </View>
            )}

            <Button
              title="Sign Up"
              onPress={handleSubmit(onSubmit)}
              isLoading={isLoading}
              className="mt-8"
            />
          </View>

          <View className="flex-row justify-center mt-10">
            <Text className="text-textMuted">Already have an account? </Text>
            <Link href="/(auth)/login" asChild>
              <Pressable>
                <Text className="text-primary font-bold">Sign In</Text>
              </Pressable>

            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}


