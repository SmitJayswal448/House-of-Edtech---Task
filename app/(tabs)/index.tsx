import { Ionicons } from '@expo/vector-icons';
import { LegendList } from '@legendapp/list';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CourseCard } from '../../src/components/course/CourseCard';
import { Skeleton } from '../../src/components/ui/Skeleton';
import { useCourseStore } from '../../src/store/courseStore';

const CATEGORIES = ['All', 'smartphones', 'laptops', 'furniture', 'womens-dresses', 'mens-watches'];


export default function CourseCatalogScreen() {
  const { courses, fetchCourses, isLoading, loadFromCache } = useCourseStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const router = useRouter();

  useEffect(() => {
    loadFromCache();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      const query = activeCategory === 'All' ? searchQuery : activeCategory;
      fetchCourses({ query, force: true });
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery, activeCategory]);

  const onRefresh = useCallback(() => {
    fetchCourses({ force: true });
  }, [fetchCourses]);


  const renderItem = useCallback(({ item }: { item: any }) => (
    <CourseCard
      course={item}
      onPress={() => router.push({
        pathname: "/course/[id]",
        params: { id: item.id }
      })}
    />
  ), [router]);

  if (isLoading && courses.length === 0) {
    return (
      <SafeAreaView className="flex-1 bg-background px-4 pt-4">
        <Skeleton height={50} className="mb-6 rounded-2xl" />
        <Skeleton height={40} width="60%" className="mb-8" />
        <View className="flex-row mb-8">
          <Skeleton height={35} width={80} borderRadius={20} className="mr-2" />
          <Skeleton height={35} width={80} borderRadius={20} className="mr-2" />
          <Skeleton height={35} width={80} borderRadius={20} className="mr-2" />
        </View>
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} height={120} className="mb-4 rounded-2xl" />
        ))}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-[#12121A]" edges={['top']}>

      <View className="px-4 pt-1">
        <Text className="text-3xl font-bold text-textPrimary dark:text-white mb-2">Find your skill</Text>


        <View className="flex-row items-center bg-surface dark:bg-[#1E1E2D] border border-border dark:border-[#2D2D3F] rounded-2xl px-4 py-3 mb-4">


          <Ionicons name="search" size={20} color="#8E8EA0" />
          <TextInput
            placeholder="Search courses or tutors"
            placeholderTextColor="#8E8EA0"
            className="flex-1 ml-2 text-textPrimary"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery !== '' && (
            <Pressable onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#8E8EA0" />
            </Pressable>
          )}
        </View>

        <View className="mb-2">
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row mb-4">

            {CATEGORIES.map((category) => (
              <Pressable
                key={category}
                onPress={() => setActiveCategory(category)}
                className={`px-6 py-2 rounded-full mr-2 border ${activeCategory === category
                    ? 'bg-primary border-primary'
                    : 'bg-surface border-border'
                  }`}
              >
                <Text
                  className={`font-medium ${activeCategory === category ? 'text-white' : 'text-textMuted'
                    }`}
                >
                  {category}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </View>

      <LegendList
        data={courses}
        renderItem={renderItem}

        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}
        estimatedItemSize={120}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={onRefresh} tintColor="#7C6FF7" />
        }
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center py-20">
            <Ionicons name="search-outline" size={60} color="#EFEFEF" />
            <Text className="text-textMuted mt-4 text-lg">No courses found</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}
