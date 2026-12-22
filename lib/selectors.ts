import type { Course, LMSData, Lesson, Quiz, QuizAttempt, User } from '@/lib/types';
import { average, monthKeyJakarta } from '@/lib/utils';

export interface QuizResultInfo {
  quiz: Quiz;
  attempts: QuizAttempt[];
  attemptCount: number;
  bestScore: number | null;
  bestAttempt?: QuizAttempt;
  passed: boolean;
  lastAttempt?: QuizAttempt;
}

export interface CourseProgressInfo {
  course: Course;
  studentId: string;
  lessons: Lesson[];
  completedLessonIds: string[];
  totalLessons: number;
  completedLessons: number;
  percent: number;
  quizzes: Quiz[];
  quizResults: QuizResultInfo[];
  quizzesPassed: number;
  allLessonsDone: boolean;
  allQuizzesPassed: boolean;
  eligibleForCertificate: boolean;
  averageBestScore: number | null;
  lastActivityAt: string | null;
  nextLesson: Lesson | null;
}

export function sortLessons(lessons: Lesson[]): Lesson[] {
  return [...lessons].sort((a, b) => a.order - b.order);
}

export function getCourseProgress(data: LMSData, studentId: string, course: Course): CourseProgressInfo {
  const lessons = sortLessons(data.lessons.filter((lesson) => lesson.courseId === course.id));
  const lessonIds = new Set(lessons.map((lesson) => lesson.id));
  const record = data.progress.find((item) => item.studentId === studentId && item.courseId === course.id);
  const completedLessonIds = (record?.completedLessonIds ?? []).filter((id) => lessonIds.has(id));
  const totalLessons = lessons.length;
  const completedLessons = completedLessonIds.length;
  const percent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  const quizzes = data.quizzes.filter((quiz) => quiz.courseId === course.id);
  const quizResults: QuizResultInfo[] = quizzes.map((quiz) => {
    const attempts = data.attempts
      .filter((attempt) => attempt.quizId === quiz.id && attempt.studentId === studentId)
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
    const bestScore = attempts.length > 0 ? Math.max(...attempts.map((attempt) => attempt.score)) : null;
    return {
      quiz,
      attempts,
      attemptCount: attempts.length,
      bestScore,
      bestAttempt: bestScore !== null ? attempts.find((attempt) => attempt.score === bestScore) : undefined,
      passed: bestScore !== null && bestScore >= quiz.passingScore,
      lastAttempt: attempts[0],
    };
  });

  const allLessonsDone = totalLessons > 0 && completedLessons === totalLessons;
  const quizzesPassed = quizResults.filter((result) => result.passed).length;
  const allQuizzesPassed = quizResults.every((result) => result.passed);
  const scoreValues = quizResults
    .map((result) => result.bestScore)
    .filter((value): value is number => value !== null);
  const activityDates = [
    ...(record ? [record.updatedAt] : []),
    ...quizResults.flatMap((result) => result.attempts.map((attempt) => attempt.submittedAt)),
  ].sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
  const nextLesson = lessons.find((lesson) => !completedLessonIds.includes(lesson.id)) ?? null;

  return {
    course,
    studentId,
    lessons,
    completedLessonIds,
    totalLessons,
    completedLessons,
    percent,
    quizzes,
    quizResults,
    quizzesPassed,
    allLessonsDone,
    allQuizzesPassed,
    eligibleForCertificate: allLessonsDone && allQuizzesPassed,
    averageBestScore: scoreValues.length > 0 ? average(scoreValues) : null,
    lastActivityAt: activityDates[0] ?? null,
    nextLesson,
  };
}

export function getEnrolledCourses(data: LMSData, studentId: string, publishedOnly = true): Course[] {
  return data.enrollments
    .filter((enrollment) => enrollment.studentId === studentId)
    .map((enrollment) => data.courses.find((course) => course.id === enrollment.courseId))
    .filter((course): course is Course => Boolean(course) && (!publishedOnly || course?.status === 'published'));
}

export function getCatalogCourses(data: LMSData, studentId: string): Course[] {
  const enrolled = new Set(
    data.enrollments.filter((enrollment) => enrollment.studentId === studentId).map((enrollment) => enrollment.courseId),
  );
  return data.courses
    .filter((course) => course.status === 'published' && !enrolled.has(course.id))
    .sort((a, b) => a.title.localeCompare(b.title));
}

export interface StudentSummary {
  infos: CourseProgressInfo[];
  totalCourses: number;
  totalLessons: number;
  completedLessons: number;
  overallPercent: number;
  averageScore: number | null;
  certificateCount: number;
  completedCourses: number;
}

export function getStudentSummary(data: LMSData, studentId: string): StudentSummary {
  const courses = getEnrolledCourses(data, studentId, true);
  const infos = courses.map((course) => getCourseProgress(data, studentId, course));
  const totalLessons = infos.reduce((sum, info) => sum + info.totalLessons, 0);
  const completedLessons = infos.reduce((sum, info) => sum + info.completedLessons, 0);
  const scores = infos.flatMap((info) =>
    info.quizResults
      .map((result) => result.bestScore)
      .filter((value): value is number => value !== null),
  );
  return {
    infos,
    totalCourses: infos.length,
    totalLessons,
    completedLessons,
    overallPercent: totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0,
    averageScore: scores.length > 0 ? average(scores) : null,
    certificateCount: infos.filter((info) => info.eligibleForCertificate).length,
    completedCourses: infos.filter((info) => info.percent === 100).length,
  };
}

export function getTeacherCourseIds(data: LMSData, teacherId: string): string[] {
  return data.courses.filter((course) => course.teacherId === teacherId).map((course) => course.id);
}

export function getTeacherStudents(data: LMSData, teacherId: string): User[] {
  const courseIds = new Set(getTeacherCourseIds(data, teacherId));
  const studentIds = new Set(
    data.enrollments.filter((enrollment) => courseIds.has(enrollment.courseId)).map((enrollment) => enrollment.studentId),
  );
  return data.users.filter((user) => user.role === 'student' && studentIds.has(user.id));
}

export interface CertificateMeta {
  number: string;
  issuedAt: string;
  finalScore: number | null;
  predicate: string;
}

export function getCertificateMeta(data: LMSData, studentId: string, info: CourseProgressInfo): CertificateMeta {
  const sortedCourses = [...data.courses].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );
  const courseIndex = sortedCourses.findIndex((course) => course.id === info.course.id) + 1;
  const sortedStudents = data.users
    .filter((user) => user.role === 'student')
    .sort((a, b) => new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime());
  const studentIndex = sortedStudents.findIndex((user) => user.id === studentId) + 1;

  const passingDates = info.quizResults
    .map((result) => result.bestAttempt?.submittedAt)
    .filter((value): value is string => Boolean(value))
    .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
  const progressRecord = data.progress.find((item) => item.studentId === studentId && item.courseId === info.course.id);
  const issuedAt = passingDates[0] ?? progressRecord?.updatedAt ?? new Date().toISOString();
  const year = new Intl.DateTimeFormat('en-US', { year: 'numeric', timeZone: 'Asia/Jakarta' }).format(
    new Date(issuedAt),
  );
  const number = `BINAR/${year}/${String(Math.max(courseIndex, 1)).padStart(2, '0')}/${String(
    Math.max(studentIndex, 1),
  ).padStart(3, '0')}`;
  const finalScore = info.averageBestScore;
  const predicate =
    finalScore === null ? 'Baik' : finalScore >= 90 ? 'Dengan Pujian' : finalScore >= 80 ? 'Sangat Baik' : 'Baik';

  return { number, issuedAt, finalScore, predicate };
}

export function getMonthKeys(isoDates: string[], monthCount = 6): { key: string; label: string; full: string; total: number }[] {
  const now = new Date();
  const months: { key: string; label: string; full: string; total: number }[] = [];
  for (let index = monthCount - 1; index >= 0; index -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - index, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    months.push({
      key,
      label: date.toLocaleDateString('id-ID', { month: 'short' }),
      full: date.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }),
      total: isoDates.filter((iso) => monthKeyJakarta(iso) === key).length,
    });
  }
  return months;
}
