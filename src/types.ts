export type UserRole = 'admin' | 'guru' | 'siswa';

export interface Profile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  class?: string;
  created_at: string;
}

export interface Student {
  id: string;
  nis: string;
  name: string;
  class: string;
  major: 'TKJ' | 'DKV' | 'AK' | 'BC' | 'MPLB' | 'BD';
}

export interface Subject {
  id: string;
  name: string;
  teacher_id: string;
}

export interface Question {
  id: string;
  subject_id: string;
  teacher_id: string;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  option_e: string;
  correct_answer: 'A' | 'B' | 'C' | 'D' | 'E';
  score_weight: number;
}

export interface Exam {
  id: string;
  title: string;
  subject_id: string;
  class: string;
  description: string;
  duration: number;
  start_at: string;
  end_at: string;
  status: 'draft' | 'publish';
  created_by: string;
  subject?: { name: string };
}

export interface ExamAttempt {
  id: string;
  exam_id: string;
  student_id: string;
  started_at: string;
  finished_at?: string;
  score: number;
  status: 'ongoing' | 'finished';
  exam?: Exam;
  student?: Profile;
}

export interface StudentAnswer {
  id: string;
  attempt_id: string;
  question_id: string;
  selected_answer: string;
  is_correct: boolean;
}
