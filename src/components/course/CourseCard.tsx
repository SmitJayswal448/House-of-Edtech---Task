import React, { memo, useCallback } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Image } from 'expo-image';


import { Ionicons } from '@expo/vector-icons';
import { Course } from '../../types/course';
import { useCourseStore } from '../../store/courseStore';
import { Card } from '../ui/Card';

interface CourseCardProps {
  course: Course;
  onPress: () => void;
}

const blurhash = 'LKN]~^%2_Nof9Fd[v#jt_9%h9G-p';

export const CourseCard = memo(({ course, onPress }: CourseCardProps) => {
  const { bookmarks, toggleBookmark } = useCourseStore();
  const isBookmarked = bookmarks.has(course.id);

  const handleBookmark = () => {
    toggleBookmark(course.id);
  };

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [{ transform: [{ scale: pressed ? 0.98 : 1 }] }]}
      className="mb-4"
    >
      <Card noPadding className="overflow-hidden border border-border">
        <View className="flex-row relative">
          <View className="w-1/3 bg-slate-100 overflow-hidden relative">
            <Image
              source={{ uri: course.thumbnail }}
              style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
              contentFit="cover"
              placeholderContentFit="cover"
              transition={200}
              cachePolicy="disk"
              placeholder={blurhash}
              onError={(error) => console.log('Image Load Error for:', course.title, error)}
            />


          </View>


          <View className="flex-1 p-4 justify-between">
            <View>
              <View className="flex-row justify-between items-start">
                <Text className="bg-primaryLight text-primary text-[10px] px-2 py-1 rounded-full font-bold overflow-hidden mb-1">
                  {course.category}
                </Text>
                <Pressable onPress={handleBookmark} hitSlop={10}>
                  <Ionicons
                    name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
                    size={20}
                    color={isBookmarked ? '#7C6FF7' : '#8E8EA0'}
                  />
                </Pressable>
              </View>
              <Text className="text-textPrimary font-bold text-base leading-tight mt-1" numberOfLines={2}>
                {course.title}
              </Text>
              
              <View className="flex-row items-center mt-2">
                <Image 
                  source={{ uri: course.instructor.avatar }} 
                  className="w-5 h-5 rounded-full mr-2" 
                  transition={200}
                  cachePolicy="disk"
                />
                <Text className="text-textMuted text-xs" numberOfLines={1}>
                  {course.instructor.name}
                </Text>
              </View>
            </View>


            <View className="flex-row justify-between items-end mt-2">
              <View className="flex-row items-center">
                <Ionicons name="star" size={14} color="#FFB347" />
                <Text className="text-textPrimary font-bold text-xs ml-1">
                  {course.rating.toFixed(1)}
                </Text>
              </View>
              <Text className="text-primary font-bold text-lg">
                ${course.price.toFixed(0)}
              </Text>
            </View>
          </View>
        </View>
      </Card>
    </Pressable>
  );
});
