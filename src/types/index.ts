export type WindowId = 
  | 'pomo' 
  | 'player' 
  | 'notes' 
  | 'flashcards' 
  | 'tasks' 
  | 'calendar' 
  | 'ambient' 
  | 'settings' 
  | 'about'
  | 'assistant';

export interface WindowState {
  id: WindowId;
  title: string;
  icon: string;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export type PomodoroMode = 'pomodoro' | 'shortBreak' | 'longBreak';

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  subject: string;
  updatedAt: string;
}

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
  level: number; // 0 = new, 1 = learning, 2 = mastered
  lastReview?: string;
}

export interface DeckItem {
  id: string;
  name: string;
  description: string;
  subject: string;
  cards: Flashcard[];
}

export interface TaskItem {
  id: string;
  title: string;
  subject: string;
  priority: 'alta' | 'média' | 'baixa';
  completed: boolean;
  pomoEstimate: number;
  dueDate: string;
}

export interface ExamEvent {
  id: string;
  title: string;
  subject: string;
  targetDate: string; // ISO or date string
  importance: 'urgente' | 'importante' | 'normal';
}

export type WallpaperOption = 'clouds' | 'desk' | 'grid' | 'soft_lilac';

export interface OsSettings {
  wallpaper: WallpaperOption;
  crtFilter: boolean;
  soundFx: boolean;
  language: 'pt' | 'en';
  accentTheme: 'lilac' | 'plum' | 'cyber';
}
