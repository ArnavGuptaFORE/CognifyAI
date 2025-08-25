export interface User {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  goals?: string;
  level?: 'beginner' | 'intermediate' | 'advanced';
}

export interface LearningSpace {
  id: string;
  title: string;
  description?: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  progress: number; // 0-100
  materials: {
    text?: string;
    fileName?: string;
  };
  aiContent?: {
    summary?: string;
    quiz?: Quiz;
    mindMap?: MindMapData;
    recommendations?: Recommendation[];
  };
}

export interface Quiz {
  id: string;
  questions: Question[];
  results?: QuizResult;
}

export interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

export interface QuizResult {
  score: number;
  totalQuestions: number;
  answers: { questionId: string; selectedAnswer: number; correct: boolean }[];
  completedAt: Date;
}

export interface MindMapData {
  nodes: MindMapNode[];
  links: MindMapLink[];
}

export interface MindMapNode {
  id: string;
  label: string;
  level: number;
  x?: number;
  y?: number;
}

export interface MindMapLink {
  source: string;
  target: string;
}

export interface Recommendation {
  id: string;
  title: string;
  url: string;
  description: string;
  type: 'article' | 'video' | 'course' | 'book';
}
