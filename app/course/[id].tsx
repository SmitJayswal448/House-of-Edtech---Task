import React, { useMemo } from 'react';
import { View, Text, ScrollView, Pressable, Share, Image, useWindowDimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useCourseStore } from '../../src/store/courseStore';
import { Button } from '../../src/components/ui/Button';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { ThemeWrapper } from '../../src/components/ui/ThemeWrapper';

export default function CourseDetailScreen() {
  const { id } = useLocalSearchParams();
  const { courses, enrolledCourses, completedCourses, bookmarks, toggleBookmark, enrollCourse } = useCourseStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();


  const course = useMemo(() => courses.find((c) => c.id === id), [courses, id]);
  const isEnrolled = enrolledCourses.has(id as string);
  const isBookmarked = bookmarks.has(id as string);
  const isCompleted = completedCourses.has(id as string);

  const scale = useSharedValue(1);

  const animatedButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handleEnroll = async () => {
    if (isCompleted) {
      return;
    }

    if (isEnrolled) {
      router.push({
        pathname: "/course/viewer",
        params: { id: course?.id }
      });
      return;
    }

    scale.value = withSpring(0.9, {}, () => {
      scale.value = withSpring(1);
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await enrollCourse(id as string);
  };

  const handleBookmark = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    toggleBookmark(id as string);
  };

  const handleShare = async () => {
    if (!course) return;
    try {
      await Share.share({
        message: `Check out this course: ${course.title} on LearnFlow!`,
      });
    } catch (e) {
      console.error(e);
    }
  };

  if (!course) {
    return (
      <ThemeWrapper>
        <View className="flex-1 bg-background dark:bg-[#12121A] items-center justify-center">
          <Text className="text-textMuted dark:text-textMuted">Course not found</Text>
          <Button title="Go Back" onPress={() => router.back()} className="mt-4" />
        </View>
      </ThemeWrapper>
    );
  }

  return (
    <ThemeWrapper>
      <View className="flex-1 bg-background dark:bg-[#12121A]">

        <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
          <View className="relative">
            <ScrollView 
              horizontal 
              pagingEnabled 
              showsHorizontalScrollIndicator={false}
              className="w-full h-[320]"
            >
              {[course.thumbnail, ...course.images].filter((img, i, arr) => arr.indexOf(img) === i).map((img, index) => (
                <Image
                  key={index}
                  source={{ uri: img }}
                  style={{ width, height: 320 }}
                  resizeMode="cover"
                />
              ))}
            </ScrollView>
            <View 
              style={{ paddingTop: Math.max(insets.top, 16) }}
              className="absolute top-0 left-0 right-0 px-4 flex-row justify-between"
            >

              <Pressable
                onPress={() => router.back()}
                className="w-10 h-10 bg-white/90 rounded-full items-center justify-center shadow-sm"
              >
                <Ionicons name="chevron-back" size={24} color="#2D2D3A" />
              </Pressable>
              <View className="flex-row">
                <Pressable
                  onPress={handleShare}
                  className="w-10 h-10 bg-white/90 rounded-full items-center justify-center shadow-sm mr-2"
                >
                  <Ionicons name="share-outline" size={20} color="#2D2D3A" />
                </Pressable>
                <Pressable
                  onPress={handleBookmark}
                  className="w-10 h-10 bg-white/90 rounded-full items-center justify-center shadow-sm"
                >
                  <Ionicons
                    name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
                    size={20}
                    color={isBookmarked ? '#7C6FF7' : '#2D2D3A'}
                  />
                </Pressable>
              </View>
            </View>
          </View>


          <View className="px-6 py-6 bg-background dark:bg-[#12121A] -mt-6 rounded-t-3xl">

            <View className="flex-row items-center mb-2">
              <View className="bg-primaryLight px-3 py-1 rounded-full">
                <Text className="text-primary text-xs font-bold">{course.category}</Text>
              </View>
              <View className="flex-row items-center ml-4">
                <Ionicons name="star" size={16} color="#FFB347" />
                <Text className="text-textPrimary font-bold ml-1">{course.rating.toFixed(1)}</Text>
              </View>
            </View>

            <Text className="text-2xl font-bold text-textPrimary dark:text-white mb-4">{course.title}</Text>
            
            <View className="flex-row justify-between bg-surface dark:bg-[#1E1E2D] p-4 rounded-2xl mb-6 border border-border dark:border-[#2D2D3F]">
              <View className="items-center flex-1">
                <Text className="text-textMuted dark:text-textMuted text-xs mb-1">Duration</Text>
                <Text className="text-textPrimary dark:text-white font-bold">{course.duration}</Text>
              </View>
              <View className="w-[1] bg-border dark:bg-[#2D2D3F] mx-2" />
              <View className="items-center flex-1">
                <Text className="text-textMuted dark:text-textMuted text-xs mb-1">Learners</Text>
                <Text className="text-textPrimary dark:text-white font-bold">{(course.enrolledCount / 1000).toFixed(1)}k+</Text>
              </View>
              <View className="w-[1] bg-border dark:bg-[#2D2D3F] mx-2" />
              <View className="items-center flex-1">
                <Text className="text-textMuted dark:text-textMuted text-xs mb-1">Price</Text>
                <Text className="text-primary font-bold">${course.price.toFixed(0)}</Text>
              </View>
            </View>


            <Text className="text-textPrimary dark:text-white font-bold text-lg mb-2">About Course</Text>
            <Text className="text-textMuted dark:text-textMuted leading-6 mb-6">
              {course.description}
            </Text>

            <Text className="text-textPrimary dark:text-white font-bold text-lg mb-4">Instructor</Text>
            <View className="flex-row items-center bg-surface dark:bg-[#1E1E2D] p-4 rounded-2xl border border-border dark:border-[#2D2D3F] mb-8">
              <Image
                source={{ uri: course.instructor.avatar }}
                className="w-14 h-14 rounded-2xl"
              />
              <View className="ml-4 flex-1">
                <Text className="text-textPrimary dark:text-white font-bold text-base">{course.instructor.name}</Text>
                <Text className="text-textMuted dark:text-textMuted text-xs" numberOfLines={1}>{course.instructor.bio}</Text>
              </View>
              <Pressable className="w-8 h-8 bg-primaryLight dark:bg-primary/20 rounded-full items-center justify-center">
                <Ionicons name="chatbubble-outline" size={16} color="#7C6FF7" />
              </Pressable>
            </View>

          </View>
        </ScrollView>

        <View 
          style={{ paddingBottom: Math.max(insets.bottom, 16) }} 
          className="bg-surface dark:bg-[#1E1E2D] border-t border-border dark:border-[#2D2D3F] px-6 pt-4"
        >

          <Animated.View style={animatedButtonStyle}>
            <Button
              title={isCompleted ? "Finished 🎉" : (isEnrolled ? "Continue Learning" : `Enroll Now - $${course.price.toFixed(0)}`)}
              onPress={handleEnroll}
              variant={isCompleted ? "secondary" : (isEnrolled ? "secondary" : "primary")}
            />
          </Animated.View>
        </View>

      </View>
    </ThemeWrapper>
  );
}
