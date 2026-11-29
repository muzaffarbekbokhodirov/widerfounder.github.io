import type { Locale } from './i18n';

export type LocalizedText = Record<Locale, string>;
export interface Department {
  id: string;
  slug: string;
  title: LocalizedText;
  description: LocalizedText;
  icon: string;
  sort_order?: number;
}
export interface Course {
  id: string;
  department_id: string;
  department_slug?: string;
  title: LocalizedText;
  description: LocalizedText;
  level: string;
  sort_order?: number;
  target_lesson_count?: number;
  language_code?: string | null;
  framework?: string | null;
  level_index?: number | null;
}
export interface Lesson {
  id: string;
  course_id: string;
  title: LocalizedText;
  summary: LocalizedText;
  content: LocalizedText;
  lesson_number: number;
  estimated_minutes: number;
  source_name: string;
  source_url: string;
  source_verified_at?: string | null;
  source_status: 'draft' | 'verified' | 'needs_review';
  published: boolean;
  content_status?: 'outline' | 'draft' | 'in_review' | 'approved' | 'published_review_needed';
}
export interface Profile {
  id: string;
  email?: string;
  full_name: string;
  role: 'user' | 'admin';
  plan: 'free' | 'premium';
  plan_expires_at?: string | null;
  interface_language: Locale;
  explanation_language: Locale;
}
