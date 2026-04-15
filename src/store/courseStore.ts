import { create } from 'zustand';
import { apiClient } from '../api/client';
import { storage } from '../services/storage';
import { ApiResponse } from '../types/api';
import { Course, Instructor } from '../types/course';
import { retryWithBackoff } from '../utils/retry';
import { notificationService } from '../services/notifications';


interface CourseState {

  courses: Course[];
  bookmarks: Set<string>;
  enrolledCourses: Set<string>;
  completedCourses: Set<string>;
  isLoading: boolean;
  error: string | null;
  lastFetched: number | null;
  fetchCourses: (params?: { page?: number; limit?: number; query?: string; force?: boolean }) => Promise<void>;
  toggleBookmark: (courseId: string) => Promise<void>;
  enrollCourse: (courseId: string) => Promise<void>;
  completeCourse: (courseId: string) => Promise<void>;
  loadFromCache: () => Promise<void>;
  clearCache: () => Promise<void>;
}

export const useCourseStore = create<CourseState>((set, get) => ({
  courses: [],
  bookmarks: new Set(),
  enrolledCourses: new Set(),
  completedCourses: new Set(),
  isLoading: false,
  error: null,
  lastFetched: null,

  loadFromCache: async () => {
    const cached = await storage.getCourses();
    const bookmarkedIds = await storage.getBookmarks();
    const enrolledIds = await storage.getData<string[]>('enrolled_courses') || [];
    const completedIds = await storage.getData<string[]>('completed_courses') || [];

    if (cached) {
      set({
        courses: cached.data,
        lastFetched: cached.timestamp,
        bookmarks: new Set(bookmarkedIds),
        enrolledCourses: new Set(enrolledIds),
        completedCourses: new Set(completedIds)
      });
    } else {
      set({
        bookmarks: new Set(bookmarkedIds),
        enrolledCourses: new Set(enrolledIds),
        completedCourses: new Set(completedIds)
      });
    }
  },


  fetchCourses: async (params = {}) => {
    const { force = false, page = 1, limit = 20, query = '' } = params;
    const { lastFetched, isLoading } = get();
    const cacheTTL = 10 * 60 * 1000; // 10 minutes

    if (!force && !query && lastFetched && (Date.now() - lastFetched < cacheTTL)) {
      return;
    }

    if (isLoading) return;

    set({ isLoading: true, error: null });
    try {
      // 1. Fetch random users as instructors
      const usersRes = await retryWithBackoff(() =>
        apiClient.get<ApiResponse<any>>('/api/v1/public/randomusers?limit=20')
      );
      const instructors: Instructor[] = usersRes.data.data.data.map((u: any) => ({
        id: u.login.uuid,
        name: `${u.name.first} ${u.name.last}`,
        avatar: u.picture.large,
        bio: 'Expert educator specializing in modern technologies and creative arts.',
      }));

      // 2. Fetch random products as courses with specific fields and filters
      const includeFields = 'category,price,thumbnail,images,title,id,description,rating';
      const endpoint = `/api/v1/public/randomproducts?page=${page}&limit=${limit}&inc=${encodeURIComponent(includeFields)}${query ? `&query=${encodeURIComponent(query)}` : ''}`;

      const productsRes = await retryWithBackoff(() =>
        apiClient.get<ApiResponse<any>>(endpoint)
      );
      const courses: Course[] = productsRes.data.data.data.map((p: any, index: number) => {
        const instructor = instructors[index % instructors.length];
        // The legacy dummyjson URLs are currently 404ing, so we'll use a reliable fallback
        // that provides high-quality images based on the product category.
        const category = p.category || 'education';
        const fallbackThumbnail = `https://loremflickr.com/600/600/${encodeURIComponent(category)}?random=${p.id}`;
        
        return {
          id: p.id.toString(),
          title: p.title,
          description: p.description,
          thumbnail: fallbackThumbnail,
          images: [fallbackThumbnail],
          price: parseFloat(p.price) || (49 + Math.floor(Math.random() * 500)),
          category: category,
          instructor,
          rating: p.rating || (4 + Math.random()),
          duration: `${Math.floor(Math.random() * 20) + 5}h`,
          enrolledCount: Math.floor(Math.random() * 5000) + 100,
        };
      });


      set({ courses, lastFetched: query ? get().lastFetched : Date.now() });
      if (!query) await storage.saveCourses(courses);
    } catch (e: any) {
      set({ error: e.message || 'Failed to fetch courses' });
    } finally {
      set({ isLoading: false });
    }
  },


  toggleBookmark: async (courseId: string) => {
    const { bookmarks } = get();
    const newBookmarks = new Set(bookmarks);
    if (newBookmarks.has(courseId)) {
      newBookmarks.delete(courseId);
    } else {
      newBookmarks.add(courseId);
      // Trigger milestone notification when reaching 5 bookmarks
      if (newBookmarks.size === 5) {
        notificationService.scheduleBookmarkMilestoneNotification();
      }
    }

    set({ bookmarks: newBookmarks });
    await storage.saveBookmarks(Array.from(newBookmarks));
  },

  enrollCourse: async (courseId: string) => {
    const { enrolledCourses } = get();
    if (enrolledCourses.has(courseId)) return;

    const newEnrolled = new Set(enrolledCourses);
    newEnrolled.add(courseId);
    set({ enrolledCourses: newEnrolled });
    await storage.saveData('enrolled_courses', Array.from(newEnrolled));
  },

  completeCourse: async (courseId: string) => {
    const { completedCourses } = get();
    if (completedCourses.has(courseId)) return;

    const newCompleted = new Set(completedCourses);
    newCompleted.add(courseId);
    set({ completedCourses: newCompleted });
    await storage.saveData('completed_courses', Array.from(newCompleted));
  },


  clearCache: async () => {
    await storage.removeData('courses_cache');
    await storage.removeData('ai_recommendations');
    await storage.removeData('ai_recommendations_time');
    set({ courses: [], lastFetched: null });
  },
}));
