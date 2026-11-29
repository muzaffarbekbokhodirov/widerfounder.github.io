import { supabase } from './supabase';
import { courses as demoCourses, departments as demoDepartments, lessons as demoLessons } from './demoData';
import type { Course, Department, Lesson } from './types';

export async function loadLearningData(includeDrafts = false) {
  if (!supabase) return { departments: demoDepartments, courses: demoCourses, lessons: demoLessons };

  // PostgREST commonly limits a response to 1,000 rows. Fetch in pages so the
  // complete 1,368-lesson WIDER library is not silently truncated.
  const loadAllLessons = async () => {
    const rows: Lesson[] = [];
    const pageSize = 1000;
    for (let from = 0; ; from += pageSize) {
      let query = supabase.from('lessons').select('*').order('course_id').order('lesson_number').range(from, from + pageSize - 1);
      if (!includeDrafts) query = query.eq('published', true);
      const { data, error } = await query;
      if (error) throw error;
      const page = (data ?? []) as Lesson[];
      rows.push(...page);
      if (page.length < pageSize) break;
    }
    return rows;
  };

  const [deptResult, courseResult, lessons] = await Promise.all([
    supabase.from('departments').select('*').eq('active', true).order('sort_order'),
    supabase.from('courses').select('*').eq('published', true).order('sort_order'),
    loadAllLessons(),
  ]);
  if (deptResult.error) throw deptResult.error;
  if (courseResult.error) throw courseResult.error;
  return {
    departments: (deptResult.data ?? []) as Department[],
    courses: (courseResult.data ?? []) as Course[],
    lessons,
  };
}

export async function saveLessonProgress(userId: string, lessonId: string, completed: boolean) {
  if (!supabase || userId === 'demo-user') {
    const key = 'wider-demo-progress';
    const saved = JSON.parse(localStorage.getItem(key) ?? '{}') as Record<string, boolean>;
    saved[lessonId] = completed;
    localStorage.setItem(key, JSON.stringify(saved));
    return;
  }
  const { error } = await supabase.from('lesson_progress').upsert({ user_id: userId, lesson_id: lessonId, completed, completed_at: completed ? new Date().toISOString() : null }, { onConflict: 'user_id,lesson_id' });
  if (error) throw error;
}

export async function getCompletedLessonIds(userId?: string) {
  if (!supabase || !userId || userId === 'demo-user') {
    const saved = JSON.parse(localStorage.getItem('wider-demo-progress') ?? '{}') as Record<string, boolean>;
    return Object.keys(saved).filter((id) => saved[id]);
  }
  const { data, error } = await supabase.from('lesson_progress').select('lesson_id').eq('user_id', userId).eq('completed', true);
  if (error) throw error;
  return (data ?? []).map((row) => row.lesson_id as string);
}

export async function createPremiumRequest(userId: string, email: string, plan: 'monthly' | 'yearly', message: string) {
  if (!supabase || userId === 'demo-user') throw new Error('Connect an account to submit a real Premium request.');
  const { error } = await supabase.from('premium_requests').insert({ user_id: userId, email, plan, message: message.trim() || null });
  if (error) throw error;
}

export async function createFeedback(userId: string, rating: number, category: string, message: string) {
  if (!supabase || userId === 'demo-user') throw new Error('Connect an account to submit feedback.');
  const { error } = await supabase.from('feedback').insert({ user_id: userId, rating, category, message });
  if (error) throw error;
}

export async function askAiTutor(question: string, explanationLanguage: string, context?: string) {
  if (!supabase) throw new Error('AI tutor is unavailable in preview mode. Connect Supabase and deploy the AI tutor function.');
  const { data, error } = await supabase.functions.invoke('ai-tutor', { body: { question, explanationLanguage, context } });
  if (error) throw error;
  if (!data?.answer) throw new Error('The AI tutor returned an empty response.');
  return data.answer as string;
}

export function isLessonPublished(lesson: Lesson) {
  return Boolean(lesson.published);
}
