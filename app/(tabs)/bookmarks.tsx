import React, { useMemo, useCallback } from 'react';
import { View, Text, Pressable } from 'react-native';
import { LegendList } from '@legendapp/list';
import { useCourseStore } from '../../src/store/courseStore';
import { CourseCard } from '../../src/components/course/CourseCard';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../src/components/ui/Button';

export default function BookmarksScreen() {
  const { courses, bookmarks } = useCourseStore();
  const router = useRouter();

  const bookmarkedCourses = useMemo(() => {
    return courses.filter((course) => bookmarks.has(course.id));
  }, [courses, bookmarks]);

  const renderItem = useCallback(({ item }: { item: any }) => (
    <CourseCard 
      course={item} 
      onPress={() => router.push({
        pathname: "/course/[id]",
        params: { id: item.id }
      })} 
    />
  ), [router]);

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-[#12121A]" edges={['top']}>
      <View className="px-5 py-2">
        <Text className="text-3xl font-bold text-textPrimary dark:text-white">Bookmarks</Text>

        <Text className="text-textMuted mt-1">Saved courses for later</Text>
      </View>


      <LegendList
        data={bookmarkedCourses}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}
        estimatedItemSize={120}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center py-20 px-8">
            <View className="w-24 h-24 bg-primaryLight rounded-full items-center justify-center mb-6">
              <Ionicons name="bookmark-outline" size={40} color="#7C6FF7" />
            </View>
            <Text className="text-textPrimary text-xl font-bold text-center">No bookmarks yet</Text>
            <Text className="text-textMuted text-center mt-2 mb-8">
              Explore our catalog and save courses you find interesting to view them here.
            </Text>
            <Button 
              title="Browse Courses" 
              onPress={() => router.push('/(tabs)')}
              className="px-10"
            />
          </View>
        }
      />
    </SafeAreaView>
  );
}
