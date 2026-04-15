import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, Alert, Switch, Modal, Linking, TouchableWithoutFeedback, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Image as ExpoImage } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../src/store/authStore';
import { useCourseStore } from '../../src/store/courseStore';
import { usePreferencesStore } from '../../src/store/preferencesStore';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';
import { useAIRecommendations } from '../../src/hooks/useAIRecommendations';
import { CourseCard } from '../../src/components/course/CourseCard';
import Animated, { FadeIn, SlideInDown, SlideOutDown } from 'react-native-reanimated';

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();
  const { enrolledCourses, completedCourses, bookmarks, clearCache, courses } = useCourseStore();
  const { isDarkMode, toggleDarkMode } = usePreferencesStore();
  const router = useRouter();

  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [isPhotoModalVisible, setIsPhotoModalVisible] = useState(false);
  const aiPicks = useAIRecommendations(courses, enrolledCourses, bookmarks);

  // We use direct async requests instead of hooks to prevent iOS permission bridging bugs

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  const checkPermission = async (type: 'camera' | 'library') => {
    const isCamera = type === 'camera';
    
    let permission = isCamera 
      ? await ImagePicker.getCameraPermissionsAsync() 
      : await ImagePicker.getMediaLibraryPermissionsAsync();

    if (permission.status === ImagePicker.PermissionStatus.GRANTED) return true;

    if (permission.canAskAgain) {
      permission = isCamera 
        ? await ImagePicker.requestCameraPermissionsAsync() 
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
        
      if (permission.status === ImagePicker.PermissionStatus.GRANTED) return true;
    }

    Alert.alert(
      'Permission Denied',
      `You have denied ${isCamera ? 'camera' : 'photo library'} access. Please enable it in settings to continue.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Open Settings', onPress: () => Linking.openSettings() }
      ]
    );
    return false;
  };

  const takePhoto = async () => {
    setIsPhotoModalVisible(false);
    setTimeout(async () => {
      const hasPermission = await checkPermission('camera');
      if (!hasPermission) return;

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        const uri = result.assets[0].uri;
        console.log('Taken photo uri:', uri);
        useAuthStore.getState().updateProfile({ avatar: uri });
      }
    }, 400); // 400ms delay to allow iOS modal tear-down
  };

  const pickImage = async () => {
    setIsPhotoModalVisible(false);
    setTimeout(async () => {
      const hasPermission = await checkPermission('library');
      if (!hasPermission) return;

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        const uri = result.assets[0].uri;
        console.log('Picked image uri:', uri);
        useAuthStore.getState().updateProfile({ avatar: uri });
      }
    }, 400); // 400ms delay to allow iOS modal tear-down
  };


  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-[#12121A]" edges={['top']}>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
        <View className="items-center py-6">
          <Pressable onPress={() => setIsPhotoModalVisible(true)} className="relative">
            <View className="w-28 h-28 rounded-full border-4 border-surface shadow-xl bg-primaryLight items-center justify-center overflow-hidden">
              {user?.avatar ? (
                <Image
                  source={{ uri: user.avatar }}
                  className="w-full h-full"
                  style={{ width: 112, height: 112 }}
                  resizeMode="cover"
                />
              ) : (
                <View className="items-center justify-center">
                  <Ionicons name="person" size={56} color="#7C6FF7" />
                </View>
              )}
            </View>
            <View className="absolute bottom-1 right-1 bg-primary w-8 h-8 rounded-full items-center justify-center border-2 border-surface shadow-md">
              <Ionicons name="camera" size={16} color="white" />
            </View>
          </Pressable>
          <Text className="text-2xl font-bold text-textPrimary dark:text-white mt-4">{user?.username || 'Learner'}</Text>
          <Text className="text-textMuted dark:text-textMuted">{user?.email || 'learner@flow.com'}</Text>
        </View>




        <View className="flex-row justify-between mb-8">
          <View className="bg-surface p-4 rounded-2xl items-center flex-1 mr-2 border border-border">
            <Text className="text-primary font-bold text-xl">{enrolledCourses.size}</Text>
            <Text className="text-textMuted text-xs">Enrolled</Text>
          </View>
          <View className="bg-surface p-4 rounded-2xl items-center flex-1 mx-1 border border-border">
            <Text className="text-secondary font-bold text-xl">{bookmarks.size}</Text>
            <Text className="text-textMuted text-xs">Bookmarks</Text>
          </View>
          <View className="bg-surface p-4 rounded-2xl items-center flex-1 ml-2 border border-border">
            <Text className="text-accent font-bold text-xl">{completedCourses.size}</Text>
            <Text className="text-textMuted text-xs">Completed</Text>
          </View>
        </View>

        {aiPicks.length > 0 && (
          <View className="mb-8">
            <View className="flex-row items-center mb-4">
              <Text className="text-textPrimary font-bold text-lg">For You</Text>
              <View className="ml-2 bg-[#FFB347]/20 px-2 py-0.5 rounded-full">
                <Text className="text-[#FFB347] text-[10px] font-bold">AI PICK</Text>
              </View>
            </View>
            {aiPicks.map(course => (
              <CourseCard 
                key={course.id} 
                course={course} 
                onPress={() => router.push({
                  pathname: "/course/[id]",
                  params: { id: course.id }
                })}
              />
            ))}
          </View>
        )}

        <Text className="text-textPrimary dark:text-white font-bold text-lg mb-4">Settings</Text>

        
        <Card className="mb-4">
          <View className="flex-row items-center justify-between py-2">
            <View className="flex-row items-center">
              <View className="w-10 h-10 bg-primaryLight rounded-xl items-center justify-center mr-4">
                <Ionicons name="notifications" size={20} color="#7C6FF7" />
              </View>
              <Text className="text-textPrimary font-medium">Notifications</Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: '#EFEFEF', true: '#7C6FF7' }}
            />
          </View>

          <View className="h-[1] bg-border my-2" />

          <View className="flex-row items-center justify-between py-2">
            <View className="flex-row items-center">
              <View className="w-10 h-10 bg-primaryLight rounded-xl items-center justify-center mr-4">
                <Ionicons name="moon" size={20} color="#7C6FF7" />
              </View>
              <Text className="text-textPrimary font-medium">Dark Mode</Text>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={toggleDarkMode}
              trackColor={{ false: '#EFEFEF', true: '#7C6FF7' }}
            />
          </View>
        </Card>

        <Card className="mb-8">
          <Pressable 
            onPress={clearCache}
            className="flex-row items-center justify-between py-2"
          >
            <View className="flex-row items-center">
              <View className="w-10 h-10 bg-primaryLight rounded-xl items-center justify-center mr-4">
                <Ionicons name="trash" size={20} color="#7C6FF7" />
              </View>
              <Text className="text-textPrimary font-medium">Clear Cache</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#8E8EA0" />
          </Pressable>

          <View className="h-[1] bg-border my-2" />

          <Pressable className="flex-row items-center justify-between py-2">
            <View className="flex-row items-center">
              <View className="w-10 h-10 bg-primaryLight rounded-xl items-center justify-center mr-4">
                <Ionicons name="help-circle" size={20} color="#7C6FF7" />
              </View>
              <Text className="text-textPrimary font-medium">Help & Support</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#8E8EA0" />
          </Pressable>

          <View className="h-[1] bg-border my-2" />

          <Pressable 
            onPress={() => {
              throw new Error("Triggered Test Error from MiniLMS App!");
            }}
            className="flex-row items-center justify-between py-2"
          >
            <View className="flex-row items-center">
              <View className="w-10 h-10 bg-[#FF6B6B]/20 rounded-xl items-center justify-center mr-4">
                <Ionicons name="bug" size={20} color="#FF6B6B" />
              </View>
              <Text className="text-[#FF6B6B] font-medium">Test Sentry Crash</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#8E8EA0" />
          </Pressable>
        </Card>

        <Button
          title="Logout"
          onPress={handleLogout}
          variant="error"
          className="mb-8"
        />

        <Text className="text-center text-textMuted text-xs mb-4">LearnFlow v1.0.0</Text>
      </ScrollView>

      {/* Photo Selection Bottom Sheet */}
      <Modal
        visible={isPhotoModalVisible}
        transparent={true}
        animationType="none"
        onRequestClose={() => setIsPhotoModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setIsPhotoModalVisible(false)}>
          <Animated.View 
            entering={FadeIn}
            className="flex-1 bg-black/50 justify-end"
          >
            <TouchableWithoutFeedback>
              <Animated.View 
                entering={SlideInDown}
                exiting={SlideOutDown}
                className="bg-surface dark:bg-[#1E1E2D] rounded-t-[32px] p-8 pb-12 shadow-2xl"
              >

                <View className="items-center mb-6">
                  <View className="w-12 h-1.5 bg-border rounded-full" />
                </View>

                <Text className="text-xl font-bold text-textPrimary mb-6 text-center">
                  Update Profile Photo
                </Text>

                <View className="flex-row justify-around">
                  <Pressable 
                    onPress={takePhoto}
                    className="items-center bg-background p-6 rounded-3xl w-[42%] border border-border"
                  >
                    <View className="w-14 h-14 bg-primaryLight rounded-2xl items-center justify-center mb-3">
                      <Ionicons name="camera" size={30} color="#7C6FF7" />
                    </View>
                    <Text className="text-textPrimary font-semibold">Camera</Text>
                  </Pressable>

                  <Pressable 
                    onPress={pickImage}
                    className="items-center bg-background p-6 rounded-3xl w-[42%] border border-border"
                  >
                    <View className="w-14 h-14 bg-secondary/10 rounded-2xl items-center justify-center mb-3">
                      <Ionicons name="images" size={30} color="#4ECDC4" />
                    </View>
                    <Text className="text-textPrimary font-semibold">Library</Text>
                  </Pressable>
                </View>

                <Button 
                  title="Cancel" 
                  onPress={() => setIsPhotoModalVisible(false)}
                  variant="ghost"
                  className="mt-8"
                />
              </Animated.View>
            </TouchableWithoutFeedback>
          </Animated.View>
        </TouchableWithoutFeedback>
      </Modal>
    </SafeAreaView>

  );
}
