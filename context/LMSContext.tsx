'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AVATAR_COLOR_KEYS } from '@/lib/constants';
import { createSeedData } from '@/lib/seed';
import type {
  Activity,
  ActivityType,
  Course,
  CourseInput,
  Lesson,
  LessonInput,
  LMSData,
  MutationResult,
  Quiz,
  QuizAttempt,
  QuizInput,
  Role,
  User,
  UserInput,
} from '@/lib/types';
import { getRoleLabel, normalizeEmail, uid } from '@/lib/utils';

const DATA_KEY = 'binar_lms_data_v1';
const SESSION_KEY = 'binar_lms_session_v1';

type LoginResult = { ok: true; role: Role } | { ok: false; message: string };

interface LMSContextValue {
  hydrated: boolean;
  data: LMSData;
  currentUser: User | null;
  login: (email: string, password: string) => LoginResult;
  logout: () => void;
  resetDemoData: () => void;
  addUser: (input: UserInput) => MutationResult;
  updateUser: (id: string, input: UserInput) => MutationResult;
  deleteUser: (id: string) => MutationResult;
  addCourse: (input: CourseInput) => MutationResult;
  updateCourse: (id: string, input: CourseInput) => MutationResult;
  deleteCourse: (id: string) => MutationResult;
  addLesson: (input: LessonInput) => MutationResult;
  updateLesson: (id: string, input: LessonInput) => MutationResult;
  deleteLesson: (id: string) => MutationResult;
  addQuiz: (input: QuizInput) => MutationResult;
  updateQuiz: (id: string, input: QuizInput) => MutationResult;
  deleteQuiz: (id: string) => MutationResult;
  enrollStudent: (studentId: string, courseId: string) => MutationResult;
  unenrollStudent: (studentId: string, courseId: string) => MutationResult;
  completeLesson: (studentId: string, courseId: string, lessonId: string, completed: boolean) => MutationResult;
  submitQuiz: (quizId: string, studentId: string, answers: number[]) => { ok: true; attempt: QuizAttempt } | { ok: false; message: string };
}

const LMSContext = createContext<LMSContextValue | null>(null);

function makeActivity(
  actor: Pick<User, 'id' | 'name' | 'role'>,
  type: ActivityType,
  action: string,
  detail: string,
): Activity {
  return {
    id: uid('act'),
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    type,
    action,
    detail,
    timestamp: new Date().toISOString(),
  };
}

function appendActivity(next: LMSData, activity: Activity): LMSData {
  return { ...next, activities: [activity, ...next.activities].slice(0, 500) };
}

const NO_SESSION: MutationResult = { ok: false, message: 'Sesi tidak valid. Silakan masuk kembali.' };

export function LMSProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<LMSData>(() => createSeedData());
  const [sessionUserId, setSessionUserId] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Muat data dan sesi dari Local Storage setelah komponen terpasang di browser.
  useEffect(() => {
    try {
      const rawData = window.localStorage.getItem(DATA_KEY);
      if (rawData) {
        const parsed = JSON.parse(rawData) as Partial<LMSData>;
        if (
          parsed &&
          typeof parsed === 'object' &&
          Array.isArray(parsed.users) &&
          Array.isArray(parsed.courses) &&
          Array.isArray(parsed.lessons) &&
          Array.isArray(parsed.quizzes) &&
          Array.isArray(parsed.enrollments)
        ) {
          setData({ ...createSeedData(), ...parsed });
        }
      }
      const rawSession = window.localStorage.getItem(SESSION_KEY);
      if (rawSession) setSessionUserId(rawSession);
    } catch (error) {
      console.warn('Gagal membaca data Local Storage. Data awal akan digunakan.', error);
    }
    setHydrated(true);
  }, []);

  // Simpan seluruh perubahan data ke Local Storage.
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(DATA_KEY, JSON.stringify(data));
    } catch (error) {
      console.warn('Gagal menyimpan data ke Local Storage.', error);
    }
  }, [data, hydrated]);

  // Simpan atau hapus sesi login.
  useEffect(() => {
    if (!hydrated) return;
    try {
      if (sessionUserId) {
        window.localStorage.setItem(SESSION_KEY, sessionUserId);
      } else {
        window.localStorage.removeItem(SESSION_KEY);
      }
    } catch (error) {
      console.warn('Gagal menyimpan sesi ke Local Storage.', error);
    }
  }, [sessionUserId, hydrated]);

  const currentUser = useMemo(
    () => data.users.find((user) => user.id === sessionUserId && user.status === 'active') ?? null,
    [data.users, sessionUserId],
  );

  const login = useCallback(
    (email: string, password: string): LoginResult => {
      const cleanEmail = normalizeEmail(email);
      const user = data.users.find((item) => normalizeEmail(item.email) === cleanEmail);
      if (!user || user.password !== password) {
        return { ok: false, message: 'Email atau kata sandi tidak sesuai. Periksa kembali data Anda.' };
      }
      if (user.status !== 'active') {
        return { ok: false, message: 'Akun ini sedang nonaktif. Hubungi administrator LKP Binar.' };
      }
      setSessionUserId(user.id);
      setData((prev) =>
        appendActivity(prev, makeActivity(user, 'auth', 'Masuk ke sistem', 'Memulai sesi di BINAR LEARNING')),
      );
      return { ok: true, role: user.role };
    },
    [data.users],
  );

  const logout = useCallback(() => {
    if (currentUser) {
      setData((prev) =>
        appendActivity(prev, makeActivity(currentUser, 'auth', 'Keluar dari sistem', 'Mengakhiri sesi belajar')),
      );
    }
    setSessionUserId(null);
  }, [currentUser]);

  const resetDemoData = useCallback(() => {
    setData(createSeedData());
    setSessionUserId(null);
  }, []);

  const addUser = useCallback(
    (input: UserInput): MutationResult => {
      if (!currentUser) return NO_SESSION;
      const email = normalizeEmail(input.email);
      if (!input.name.trim()) return { ok: false, message: 'Nama pengguna wajib diisi.' };
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, message: 'Format email tidak valid.' };
      if (!input.password || input.password.length < 6) {
        return { ok: false, message: 'Kata sandi minimal 6 karakter.' };
      }
      if (data.users.some((user) => normalizeEmail(user.email) === email)) {
        return { ok: false, message: 'Email tersebut sudah digunakan oleh pengguna lain.' };
      }
      const now = new Date().toISOString();
      const newUser: User = {
        id: uid('u'),
        name: input.name.trim(),
        email,
        password: input.password,
        role: input.role,
        status: input.status,
        phone: input.phone.trim(),
        bio: input.bio.trim(),
        avatarColor: input.avatarColor ?? AVATAR_COLOR_KEYS[data.users.length % AVATAR_COLOR_KEYS.length],
        joinedAt: now,
      };
      setData((prev) =>
        appendActivity(
          { ...prev, users: [...prev.users, newUser] },
          makeActivity(currentUser, 'user', 'Menambahkan pengguna', `${newUser.name} sebagai ${getRoleLabel(newUser.role)}`),
        ),
      );
      return { ok: true, id: newUser.id };
    },
    [currentUser, data.users],
  );

  const updateUser = useCallback(
    (id: string, input: UserInput): MutationResult => {
      if (!currentUser) return NO_SESSION;
      const existing = data.users.find((user) => user.id === id);
      if (!existing) return { ok: false, message: 'Pengguna tidak ditemukan.' };
      const email = normalizeEmail(input.email);
      if (!input.name.trim()) return { ok: false, message: 'Nama pengguna wajib diisi.' };
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, message: 'Format email tidak valid.' };
      if (data.users.some((user) => user.id !== id && normalizeEmail(user.email) === email)) {
        return { ok: false, message: 'Email tersebut sudah digunakan oleh pengguna lain.' };
      }
      if (input.password && input.password.length < 6) {
        return { ok: false, message: 'Kata sandi minimal 6 karakter.' };
      }
      if (existing.id === currentUser.id) {
        if (input.role !== existing.role) {
          return { ok: false, message: 'Anda tidak dapat mengubah peran akun sendiri.' };
        }
        if (input.status !== 'active') {
          return { ok: false, message: 'Anda tidak dapat menonaktifkan akun sendiri.' };
        }
      }
      const activeAdmins = data.users.filter((user) => user.role === 'admin' && user.status === 'active');
      if (
        existing.role === 'admin' &&
        existing.status === 'active' &&
        (input.role !== 'admin' || input.status !== 'active') &&
        activeAdmins.length <= 1
      ) {
        return { ok: false, message: 'Sistem harus memiliki minimal satu administrator aktif.' };
      }
      if (
        existing.role === 'teacher' &&
        input.role !== 'teacher' &&
        data.courses.some((course) => course.teacherId === existing.id)
      ) {
        return {
          ok: false,
          message: 'Guru masih mengampu kursus. Pindahkan kursus tersebut sebelum mengubah peran atau menghapusnya.',
        };
      }

      const updated: User = {
        ...existing,
        name: input.name.trim(),
        email,
        password: input.password && input.password.length > 0 ? input.password : existing.password,
        role: input.role,
        status: input.status,
        phone: input.phone.trim(),
        bio: input.bio.trim(),
        avatarColor: input.avatarColor ?? existing.avatarColor,
      };

      setData((prev) =>
        appendActivity(
          { ...prev, users: prev.users.map((user) => (user.id === id ? updated : user)) },
          makeActivity(currentUser, 'user', 'Memperbarui data pengguna', `${updated.name} — data pengguna diperbarui`),
        ),
      );
      return { ok: true, id };
    },
    [currentUser, data.courses, data.users],
  );

  const deleteUser = useCallback(
    (id: string): MutationResult => {
      if (!currentUser) return NO_SESSION;
      const target = data.users.find((user) => user.id === id);
      if (!target) return { ok: false, message: 'Pengguna tidak ditemukan.' };
      if (target.id === currentUser.id) {
        return { ok: false, message: 'Anda tidak dapat menghapus akun sendiri.' };
      }
      if (target.role === 'admin' && target.status === 'active') {
        const activeAdmins = data.users.filter((user) => user.role === 'admin' && user.status === 'active');
        if (activeAdmins.length <= 1) {
          return { ok: false, message: 'Sistem harus memiliki minimal satu administrator aktif.' };
        }
      }
      if (target.role === 'teacher' && data.courses.some((course) => course.teacherId === target.id)) {
        return {
          ok: false,
          message: 'Guru masih mengampu kursus. Pindahkan atau hapus kursus tersebut terlebih dahulu.',
        };
      }

      setData((prev) =>
        appendActivity(
          {
            ...prev,
            users: prev.users.filter((user) => user.id !== id),
            enrollments: prev.enrollments.filter((enrollment) => enrollment.studentId !== id),
            progress: prev.progress.filter((record) => record.studentId !== id),
            attempts: prev.attempts.filter((attempt) => attempt.studentId !== id),
          },
          makeActivity(currentUser, 'user', 'Menghapus pengguna', `${target.name} (${getRoleLabel(target.role)})`),
        ),
      );
      return { ok: true };
    },
    [currentUser, data.courses, data.users],
  );

  const addCourse = useCallback(
    (input: CourseInput): MutationResult => {
      if (!currentUser) return NO_SESSION;
      if (!input.title.trim()) return { ok: false, message: 'Judul kursus wajib diisi.' };
      if (!input.description.trim()) return { ok: false, message: 'Deskripsi kursus wajib diisi.' };
      if (!Number.isFinite(input.durationHours) || input.durationHours <= 0) {
        return { ok: false, message: 'Durasi kursus harus lebih dari 0 jam.' };
      }
      const teacher = data.users.find((user) => user.id === input.teacherId && user.role === 'teacher');
      if (!teacher) return { ok: false, message: 'Pilih guru pengampu yang valid.' };
      const now = new Date().toISOString();
      const course: Course = {
        ...input,
        id: uid('c'),
        title: input.title.trim(),
        description: input.description.trim(),
        durationHours: Math.round(input.durationHours),
        createdAt: now,
        updatedAt: now,
      };
      setData((prev) =>
        appendActivity(
          { ...prev, courses: [...prev.courses, course] },
          makeActivity(
            currentUser,
            'course',
            'Menambahkan kursus',
            `${course.title} (${course.status === 'published' ? 'publik' : 'draft'})`,
          ),
        ),
      );
      return { ok: true, id: course.id };
    },
    [currentUser, data.users],
  );

  const updateCourse = useCallback(
    (id: string, input: CourseInput): MutationResult => {
      if (!currentUser) return NO_SESSION;
      const existing = data.courses.find((course) => course.id === id);
      if (!existing) return { ok: false, message: 'Kursus tidak ditemukan.' };
      if (!input.title.trim()) return { ok: false, message: 'Judul kursus wajib diisi.' };
      if (!input.description.trim()) return { ok: false, message: 'Deskripsi kursus wajib diisi.' };
      if (!Number.isFinite(input.durationHours) || input.durationHours <= 0) {
        return { ok: false, message: 'Durasi kursus harus lebih dari 0 jam.' };
      }
      const teacher = data.users.find((user) => user.id === input.teacherId && user.role === 'teacher');
      if (!teacher) return { ok: false, message: 'Pilih guru pengampu yang valid.' };
      const updated: Course = {
        ...existing,
        ...input,
        title: input.title.trim(),
        description: input.description.trim(),
        durationHours: Math.round(input.durationHours),
        updatedAt: new Date().toISOString(),
      };
      setData((prev) =>
        appendActivity(
          { ...prev, courses: prev.courses.map((course) => (course.id === id ? updated : course)) },
          makeActivity(
            currentUser,
            'course',
            'Memperbarui kursus',
            `${updated.title} — ${updated.status === 'published' ? 'publik' : 'draft'}`,
          ),
        ),
      );
      return { ok: true, id };
    },
    [currentUser, data.courses, data.users],
  );

  const deleteCourse = useCallback(
    (id: string): MutationResult => {
      if (!currentUser) return NO_SESSION;
      const target = data.courses.find((course) => course.id === id);
      if (!target) return { ok: false, message: 'Kursus tidak ditemukan.' };
      setData((prev) => {
        const quizIds = new Set(prev.quizzes.filter((quiz) => quiz.courseId === id).map((quiz) => quiz.id));
        return appendActivity(
          {
            ...prev,
            courses: prev.courses.filter((course) => course.id !== id),
            lessons: prev.lessons.filter((lesson) => lesson.courseId !== id),
            quizzes: prev.quizzes.filter((quiz) => quiz.courseId !== id),
            enrollments: prev.enrollments.filter((enrollment) => enrollment.courseId !== id),
            progress: prev.progress.filter((record) => record.courseId !== id),
            attempts: prev.attempts.filter((attempt) => !quizIds.has(attempt.quizId)),
          },
          makeActivity(currentUser, 'course', 'Menghapus kursus', `${target.title} beserta materi, kuis, dan data peserta`),
        );
      });
      return { ok: true };
    },
    [currentUser, data.courses],
  );

  const addLesson = useCallback(
    (input: LessonInput): MutationResult => {
      if (!currentUser) return NO_SESSION;
      const course = data.courses.find((item) => item.id === input.courseId);
      if (!course) return { ok: false, message: 'Kursus tidak ditemukan.' };
      if (!input.title.trim()) return { ok: false, message: 'Judul materi wajib diisi.' };
      if (!input.content.trim()) return { ok: false, message: 'Isi materi wajib diisi.' };
      if (!Number.isFinite(input.durationMinutes) || input.durationMinutes <= 0) {
        return { ok: false, message: 'Durasi materi harus lebih dari 0 menit.' };
      }
      const maxOrder = data.lessons
        .filter((lesson) => lesson.courseId === course.id)
        .reduce((max, lesson) => Math.max(max, lesson.order), 0);
      const now = new Date().toISOString();
      const lesson: Lesson = {
        id: uid('l'),
        courseId: course.id,
        title: input.title.trim(),
        description: input.description.trim(),
        content: input.content.trim(),
        videoUrl: input.videoUrl.trim(),
        durationMinutes: Math.round(input.durationMinutes),
        order: maxOrder + 1,
        attachment: input.attachment ?? null,
        createdAt: now,
        updatedAt: now,
      };
      setData((prev) =>
        appendActivity(
          { ...prev, lessons: [...prev.lessons, lesson] },
          makeActivity(currentUser, 'lesson', 'Menambahkan materi', `${lesson.title} — ${course.title}`),
        ),
      );
      return { ok: true, id: lesson.id };
    },
    [currentUser, data.courses, data.lessons],
  );

  const updateLesson = useCallback(
    (id: string, input: LessonInput): MutationResult => {
      if (!currentUser) return NO_SESSION;
      const existing = data.lessons.find((lesson) => lesson.id === id);
      if (!existing) return { ok: false, message: 'Materi tidak ditemukan.' };
      const course = data.courses.find((item) => item.id === input.courseId);
      if (!course) return { ok: false, message: 'Kursus tidak ditemukan.' };
      if (!input.title.trim()) return { ok: false, message: 'Judul materi wajib diisi.' };
      if (!input.content.trim()) return { ok: false, message: 'Isi materi wajib diisi.' };
      if (!Number.isFinite(input.durationMinutes) || input.durationMinutes <= 0) {
        return { ok: false, message: 'Durasi materi harus lebih dari 0 menit.' };
      }
      const updated: Lesson = {
        ...existing,
        courseId: course.id,
        title: input.title.trim(),
        description: input.description.trim(),
        content: input.content.trim(),
        videoUrl: input.videoUrl.trim(),
        durationMinutes: Math.round(input.durationMinutes),
        attachment: input.attachment ?? null,
        updatedAt: new Date().toISOString(),
      };
      setData((prev) =>
        appendActivity(
          { ...prev, lessons: prev.lessons.map((lesson) => (lesson.id === id ? updated : lesson)) },
          makeActivity(currentUser, 'lesson', 'Memperbarui materi', `${updated.title} — ${course.title}`),
        ),
      );
      return { ok: true, id };
    },
    [currentUser, data.courses, data.lessons],
  );

  const deleteLesson = useCallback(
    (id: string): MutationResult => {
      if (!currentUser) return NO_SESSION;
      const target = data.lessons.find((lesson) => lesson.id === id);
      if (!target) return { ok: false, message: 'Materi tidak ditemukan.' };
      const course = data.courses.find((item) => item.id === target.courseId);
      setData((prev) =>
        appendActivity(
          {
            ...prev,
            lessons: prev.lessons.filter((lesson) => lesson.id !== id),
            progress: prev.progress
              .map((record) => {
                if (record.courseId !== target.courseId || !record.completedLessonIds.includes(id)) return record;
                const completedAt = { ...record.completedAt };
                delete completedAt[id];
                return {
                  ...record,
                  completedLessonIds: record.completedLessonIds.filter((lessonId) => lessonId !== id),
                  completedAt,
                  lastLessonId: record.lastLessonId === id ? undefined : record.lastLessonId,
                };
              })
              .filter((record) => record.completedLessonIds.length > 0 || Boolean(record.lastLessonId)),
          },
          makeActivity(currentUser, 'lesson', 'Menghapus materi', `${target.title}${course ? ` — ${course.title}` : ''}`),
        ),
      );
      return { ok: true };
    },
    [currentUser, data.courses, data.lessons],
  );

  const addQuiz = useCallback(
    (input: QuizInput): MutationResult => {
      if (!currentUser) return NO_SESSION;
      const course = data.courses.find((item) => item.id === input.courseId);
      if (!course) return { ok: false, message: 'Kursus tidak ditemukan.' };
      if (!input.title.trim()) return { ok: false, message: 'Judul kuis wajib diisi.' };
      if (!Number.isFinite(input.durationMinutes) || input.durationMinutes <= 0) {
        return { ok: false, message: 'Durasi kuis harus lebih dari 0 menit.' };
      }
      if (input.questions.length === 0) return { ok: false, message: 'Kuis harus memiliki minimal satu soal.' };
      const now = new Date().toISOString();
      const quiz: Quiz = {
        id: uid('q'),
        courseId: course.id,
        title: input.title.trim(),
        description: input.description.trim(),
        durationMinutes: Math.round(input.durationMinutes),
        passingScore: Math.round(input.passingScore),
        questions: input.questions.map((question) => ({ ...question, options: [...question.options] })),
        createdAt: now,
        updatedAt: now,
      };
      setData((prev) =>
        appendActivity(
          { ...prev, quizzes: [...prev.quizzes, quiz] },
          makeActivity(currentUser, 'quiz', 'Menambahkan kuis', `${quiz.title} — ${course.title}`),
        ),
      );
      return { ok: true, id: quiz.id };
    },
    [currentUser, data.courses],
  );

  const updateQuiz = useCallback(
    (id: string, input: QuizInput): MutationResult => {
      if (!currentUser) return NO_SESSION;
      const existing = data.quizzes.find((quiz) => quiz.id === id);
      if (!existing) return { ok: false, message: 'Kuis tidak ditemukan.' };
      const course = data.courses.find((item) => item.id === input.courseId);
      if (!course) return { ok: false, message: 'Kursus tidak ditemukan.' };
      if (!input.title.trim()) return { ok: false, message: 'Judul kuis wajib diisi.' };
      if (!Number.isFinite(input.durationMinutes) || input.durationMinutes <= 0) {
        return { ok: false, message: 'Durasi kuis harus lebih dari 0 menit.' };
      }
      if (input.questions.length === 0) return { ok: false, message: 'Kuis harus memiliki minimal satu soal.' };
      const updated: Quiz = {
        ...existing,
        courseId: course.id,
        title: input.title.trim(),
        description: input.description.trim(),
        durationMinutes: Math.round(input.durationMinutes),
        passingScore: Math.round(input.passingScore),
        questions: input.questions.map((question) => ({ ...question, options: [...question.options] })),
        updatedAt: new Date().toISOString(),
      };
      setData((prev) =>
        appendActivity(
          { ...prev, quizzes: prev.quizzes.map((quiz) => (quiz.id === id ? updated : quiz)) },
          makeActivity(currentUser, 'quiz', 'Memperbarui kuis', `${updated.title} — ${course.title}`),
        ),
      );
      return { ok: true, id };
    },
    [currentUser, data.courses, data.quizzes],
  );

  const deleteQuiz = useCallback(
    (id: string): MutationResult => {
      if (!currentUser) return NO_SESSION;
      const target = data.quizzes.find((quiz) => quiz.id === id);
      if (!target) return { ok: false, message: 'Kuis tidak ditemukan.' };
      setData((prev) =>
        appendActivity(
          {
            ...prev,
            quizzes: prev.quizzes.filter((quiz) => quiz.id !== id),
            attempts: prev.attempts.filter((attempt) => attempt.quizId !== id),
          },
          makeActivity(currentUser, 'quiz', 'Menghapus kuis', `${target.title} beserta riwayat nilainya`),
        ),
      );
      return { ok: true };
    },
    [currentUser, data.quizzes],
  );

  const enrollStudent = useCallback(
    (studentId: string, courseId: string): MutationResult => {
      if (!currentUser) return NO_SESSION;
      const student = data.users.find((user) => user.id === studentId && user.role === 'student');
      if (!student) return { ok: false, message: 'Siswa tidak ditemukan.' };
      const course = data.courses.find((item) => item.id === courseId);
      if (!course) return { ok: false, message: 'Kursus tidak ditemukan.' };
      if (data.enrollments.some((item) => item.studentId === studentId && item.courseId === courseId)) {
        return { ok: false, message: 'Siswa sudah terdaftar di kursus ini.' };
      }
      const enrollment = {
        id: uid('e'),
        studentId,
        courseId,
        enrolledAt: new Date().toISOString(),
      };
      const isSelf = currentUser.id === studentId;
      setData((prev) =>
        appendActivity(
          { ...prev, enrollments: [...prev.enrollments, enrollment] },
          makeActivity(
            currentUser,
            'enrollment',
            isSelf ? 'Mendaftar kursus' : 'Menambahkan peserta',
            isSelf ? `${student.name} mendaftar ke ${course.title}` : `${student.name} terdaftar di ${course.title}`,
          ),
        ),
      );
      return { ok: true, id: enrollment.id };
    },
    [currentUser, data.courses, data.enrollments, data.users],
  );

  const unenrollStudent = useCallback(
    (studentId: string, courseId: string): MutationResult => {
      if (!currentUser) return NO_SESSION;
      const student = data.users.find((user) => user.id === studentId);
      const course = data.courses.find((item) => item.id === courseId);
      if (!student || !course) return { ok: false, message: 'Data peserta atau kursus tidak ditemukan.' };
      setData((prev) => {
        const quizIds = new Set(prev.quizzes.filter((quiz) => quiz.courseId === courseId).map((quiz) => quiz.id));
        return appendActivity(
          {
            ...prev,
            enrollments: prev.enrollments.filter(
              (item) => !(item.studentId === studentId && item.courseId === courseId),
            ),
            progress: prev.progress.filter(
              (record) => !(record.studentId === studentId && record.courseId === courseId),
            ),
            attempts: prev.attempts.filter(
              (attempt) => !(attempt.studentId === studentId && quizIds.has(attempt.quizId)),
            ),
          },
          makeActivity(currentUser, 'enrollment', 'Menghapus peserta', `${student.name} dikeluarkan dari ${course.title}`),
        );
      });
      return { ok: true };
    },
    [currentUser, data.courses, data.users],
  );

  const completeLesson = useCallback(
    (studentId: string, courseId: string, lessonId: string, completed: boolean): MutationResult => {
      const student = data.users.find((user) => user.id === studentId);
      if (!student) return { ok: false, message: 'Siswa tidak ditemukan.' };
      const course = data.courses.find((item) => item.id === courseId);
      const lesson = data.lessons.find((item) => item.id === lessonId && item.courseId === courseId);
      if (!course || !lesson) return { ok: false, message: 'Materi atau kursus tidak ditemukan.' };
      if (!data.enrollments.some((item) => item.studentId === studentId && item.courseId === courseId)) {
        return { ok: false, message: 'Anda belum terdaftar di kursus ini.' };
      }
      const actor = currentUser ?? student;
      const now = new Date().toISOString();
      setData((prev) => {
        const existing = prev.progress.find((item) => item.studentId === studentId && item.courseId === courseId);
        const base = existing ?? {
          id: `p_${studentId}_${courseId}`,
          studentId,
          courseId,
          completedLessonIds: [],
          completedAt: {},
          updatedAt: now,
        };
        const completedAt = { ...base.completedAt };
        let completedLessonIds = [...base.completedLessonIds];
        if (completed) {
          if (!completedLessonIds.includes(lessonId)) completedLessonIds = [...completedLessonIds, lessonId];
          completedAt[lessonId] = now;
        } else {
          completedLessonIds = completedLessonIds.filter((id) => id !== lessonId);
          delete completedAt[lessonId];
        }
        const updatedRecord = {
          ...base,
          completedLessonIds,
          completedAt,
          lastLessonId: completed ? lessonId : base.lastLessonId,
          updatedAt: now,
        };
        const progress = existing
          ? prev.progress.map((item) => (item.id === existing.id ? updatedRecord : item))
          : [...prev.progress, updatedRecord];
        return appendActivity(
          { ...prev, progress },
          makeActivity(
            actor,
            'progress',
            completed ? 'Menyelesaikan materi' : 'Membuka ulang materi',
            `${lesson.title} — ${course.title}`,
          ),
        );
      });
      return { ok: true };
    },
    [currentUser, data.courses, data.enrollments, data.lessons, data.users],
  );

  const submitQuiz = useCallback(
    (quizId: string, studentId: string, answers: number[]): { ok: true; attempt: QuizAttempt } | { ok: false; message: string } => {
      const quiz = data.quizzes.find((item) => item.id === quizId);
      if (!quiz) return { ok: false, message: 'Kuis tidak ditemukan.' };
      const student = data.users.find((user) => user.id === studentId);
      if (!student) return { ok: false, message: 'Siswa tidak ditemukan.' };
      const course = data.courses.find((item) => item.id === quiz.courseId);
      if (!data.enrollments.some((item) => item.studentId === studentId && item.courseId === quiz.courseId)) {
        return { ok: false, message: 'Anda belum terdaftar di kursus ini.' };
      }
      const totalQuestions = quiz.questions.length;
      const correctCount = quiz.questions.reduce(
        (count, question, index) => count + (answers[index] === question.correctIndex ? 1 : 0),
        0,
      );
      const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
      const attempt: QuizAttempt = {
        id: uid('a'),
        quizId: quiz.id,
        studentId,
        answers: quiz.questions.map((_, index) => (typeof answers[index] === 'number' ? answers[index] : -1)),
        correctCount,
        totalQuestions,
        score,
        submittedAt: new Date().toISOString(),
      };
      const actor = currentUser ?? student;
      setData((prev) =>
        appendActivity(
          { ...prev, attempts: [...prev.attempts, attempt] },
          makeActivity(
            actor,
            'quiz',
            'Menyelesaikan kuis',
            `${quiz.title}${course ? ` — ${course.title}` : ''} dengan nilai ${score} (${
              score >= quiz.passingScore ? 'lulus' : 'belum lulus'
            })`,
          ),
        ),
      );
      return { ok: true, attempt };
    },
    [currentUser, data.courses, data.enrollments, data.quizzes, data.users],
  );

  const value = useMemo<LMSContextValue>(
    () => ({
      hydrated,
      data,
      currentUser,
      login,
      logout,
      resetDemoData,
      addUser,
      updateUser,
      deleteUser,
      addCourse,
      updateCourse,
      deleteCourse,
      addLesson,
      updateLesson,
      deleteLesson,
      addQuiz,
      updateQuiz,
      deleteQuiz,
      enrollStudent,
      unenrollStudent,
      completeLesson,
      submitQuiz,
    }),
    [
      hydrated,
      data,
      currentUser,
      login,
      logout,
      resetDemoData,
      addUser,
      updateUser,
      deleteUser,
      addCourse,
      updateCourse,
      deleteCourse,
      addLesson,
      updateLesson,
      deleteLesson,
      addQuiz,
      updateQuiz,
      deleteQuiz,
      enrollStudent,
      unenrollStudent,
      completeLesson,
      submitQuiz,
    ],
  );

  return <LMSContext.Provider value={value}>{children}</LMSContext.Provider>;
}

export function useLMS(): LMSContextValue {
  const context = useContext(LMSContext);
  if (!context) {
    throw new Error('useLMS harus digunakan di dalam LMSProvider.');
  }
  return context;
}
