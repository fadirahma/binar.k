export type Role = 'admin' | 'teacher' | 'student';
export type UserStatus = 'active' | 'inactive';
export type CourseStatus = 'published' | 'draft';
export type CourseLevel = 'Dasar' | 'Menengah' | 'Lanjut';
export type CourseColor = 'blue' | 'indigo' | 'sky' | 'teal' | 'cyan' | 'violet' | 'navy';

export type ActivityType =
  | 'auth'
  | 'course'
  | 'lesson'
  | 'quiz'
  | 'user'
  | 'enrollment'
  | 'progress'
  | 'certificate';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  status: UserStatus;
  phone: string;
  bio: string;
  avatarColor: string;
  joinedAt: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  level: CourseLevel;
  teacherId: string;
  durationHours: number;
  status: CourseStatus;
  color: CourseColor;
  createdAt: string;
  updatedAt: string;
}

export interface Attachment {
  name: string;
  size: number;
  type: string;
  uploadedAt: string;
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  description: string;
  content: string;
  videoUrl: string;
  durationMinutes: number;
  order: number;
  attachment?: Attachment | null;
  createdAt: string;
  updatedAt: string;
}

export interface QuizQuestion {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Quiz {
  id: string;
  courseId: string;
  title: string;
  description: string;
  durationMinutes: number;
  passingScore: number;
  questions: QuizQuestion[];
  createdAt: string;
  updatedAt: string;
}

export interface Enrollment {
  id: string;
  studentId: string;
  courseId: string;
  enrolledAt: string;
}

export interface ProgressRecord {
  id: string;
  studentId: string;
  courseId: string;
  completedLessonIds: string[];
  completedAt: Record<string, string>;
  lastLessonId?: string;
  updatedAt: string;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  studentId: string;
  answers: number[];
  correctCount: number;
  totalQuestions: number;
  score: number;
  submittedAt: string;
}

export interface Activity {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: Role;
  type: ActivityType;
  action: string;
  detail: string;
  timestamp: string;
}

export interface LMSData {
  users: User[];
  courses: Course[];
  lessons: Lesson[];
  quizzes: Quiz[];
  enrollments: Enrollment[];
  progress: ProgressRecord[];
  attempts: QuizAttempt[];
  activities: Activity[];
}

export interface UserInput {
  name: string;
  email: string;
  password?: string;
  role: Role;
  status: UserStatus;
  phone: string;
  bio: string;
  avatarColor?: string;
}

export interface CourseInput {
  title: string;
  description: string;
  category: string;
  level: CourseLevel;
  teacherId: string;
  durationHours: number;
  status: CourseStatus;
  color: CourseColor;
}

export interface LessonInput {
  courseId: string;
  title: string;
  description: string;
  content: string;
  videoUrl: string;
  durationMinutes: number;
  attachment?: Attachment | null;
}

export interface QuizInput {
  courseId: string;
  title: string;
  description: string;
  durationMinutes: number;
  passingScore: number;
  questions: QuizQuestion[];
}

export type MutationResult = { ok: true; id?: string } | { ok: false; message: string };
