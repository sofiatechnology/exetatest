export type SeedQuestion = {
  question: string;
  options: string[];
  answer: number;
};

export type SeedCourse = {
  course: string;
  passage: string | null;
  questions: SeedQuestion[];
};

export type SeedItem = {
  type: 'cg' | 'sc' | 'co' | 'la';
  courses: SeedCourse[];
};

export type SeedYear = {
  year: number;
  items: SeedItem[];
};