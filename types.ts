export interface Task {
  id: string;
  title: string;
  completed: boolean;
  createdAt: number;
  pomodoros?: number;
}

export type Priority = 'HIGH' | 'MEDIUM' | 'LOW';

export interface FollowUpTask {
  id: string;
  title: string;
  priority: Priority;
  completed: boolean;
  createdAt: number;
}

export interface ReflectionDocument {
  id: string;
  fileName: string;
  fileSize: string;
}

export interface BookReflection {
  id: string;
  text: string;
  createdAt: number;
  documents: ReflectionDocument[];
}

export interface ReadingTask extends Task {
  bookTitle: string;
  author?: string;
  currentProgress: number; 
  totalGoal: number;
  coverColor?: string; 
  reflections?: BookReflection[];
}

export interface Wish {
  id: string;
  title: string;
  description: string;
  isAchieved: boolean;
  createdAt: number;
  achievedAt?: number;
}

export type CalendarNotes = Record<string, string>; // mapping 'YYYY-M-D' to a note string

export interface AIFeedback {
  moodEmoji: string;
  summary: string;
  actionableTip: string;
}

export interface DailyReview {
  id: string;
  date: string;
  reflection: string;
  feedback?: AIFeedback;
  createdAt: number;
}

export type MusingNodeType = 'FOLDER' | 'FILE';

export interface MusingNode {
  id: string;
  parentId: string | null;
  name: string;
  type: MusingNodeType;
  content?: string;
  createdAt: number;
  updatedAt: number;
}

export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  TASKS = 'TASKS',
  TIMER = 'TIMER', 
  READING = 'READING',
  CALENDAR = 'CALENDAR', 
  WISHES = 'WISHES',
  MUSINGS = 'MUSINGS',
  REVIEW = 'REVIEW',
}