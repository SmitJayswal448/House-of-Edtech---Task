export interface Instructor {
  id: string;
  name: string;
  avatar: string;
  bio: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  images: string[];
  price: number;
  category: string;
  instructor: Instructor;
  rating: number;
  duration: string;
  enrolledCount: number;
}


export interface Bookmark {
  courseId: string;
  bookmarkedAt: number;
}
