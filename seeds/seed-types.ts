/**
 * Seed shapes aligned with DB tables:
 * items → courses → question → responses
 *
 * courses: name, title, passage, author
 * question: question, time_limit
 * responses: question (denormalized), option_text, is_correct
 */

export type SeedQuestion = {
  /** question.question */
  question: string;
  /** responses.option_text — one row per option */
  options: string[];
  /** 0-based index of the correct option → responses.is_correct */
  answer: number;
  /** question.time_limit (seconds), optional */
  time_limit?: number | null;
};

export type SeedCourse = {
  /** courses.name (e.g. Anglais, Français) */
  course: string;
  /** courses.title — null when the exam prints none */
  title?: string | null;
  /** courses.passage — reading text; null for courses without a passage */
  passage: string | null;
  /** courses.author — null when the exam prints none */
  author?: string | null;
  questions: SeedQuestion[];
};

export type SeedItem = {
  /** items.category */
  type: 'cg' | 'sc' | 'co' | 'la';
  courses: SeedCourse[];
};

export type SeedYear = {
  /** items.year */
  year: number;
  items: SeedItem[];
};
