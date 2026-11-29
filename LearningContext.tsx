import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { getCompletedLessonIds, loadLearningData, saveLessonProgress } from '../lib/services';
import type { Course, Department, Lesson } from '../lib/types';

type LearningContextValue = {
  departments: Department[];
  courses: Course[];
  lessons: Lesson[];
  completedLessonIds: string[];
  loading: boolean;
  error: string;
  refresh: () => Promise<void>;
  setLessonComplete: (lessonId: string, completed: boolean) => Promise<void>;
};
const LearningContext = createContext<LearningContextValue | null>(null);

export function LearningProvider({ children }: { children: ReactNode }) {
  const { profile } = useAuth();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = async () => {
    setLoading(true); setError('');
    try {
      const data = await loadLearningData(profile?.role === 'admin');
      setDepartments(data.departments); setCourses(data.courses); setLessons(data.lessons);
      setCompletedLessonIds(await getCompletedLessonIds(profile?.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load learning data.');
    } finally { setLoading(false); }
  };

  useEffect(() => { void refresh(); }, [profile?.role]);
  useEffect(() => {
    getCompletedLessonIds(profile?.id).then(setCompletedLessonIds).catch(() => undefined);
  }, [profile?.id]);

  const setLessonComplete = async (lessonId: string, completed: boolean) => {
    if (!profile) throw new Error('Sign in to track lesson progress.');
    await saveLessonProgress(profile.id, lessonId, completed);
    setCompletedLessonIds((current) => completed ? [...new Set([...current, lessonId])] : current.filter((id) => id !== lessonId));
  };

  const value = useMemo(() => ({ departments, courses, lessons, completedLessonIds, loading, error, refresh, setLessonComplete }), [departments, courses, lessons, completedLessonIds, loading, error, profile]);
  return <LearningContext.Provider value={value}>{children}</LearningContext.Provider>;
}

export function useLearning() {
  const context = useContext(LearningContext);
  if (!context) throw new Error('useLearning must be used inside LearningProvider');
  return context;
}
