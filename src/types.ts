export interface SubTask {
  id: string;
  text: string;
  completed: boolean;
}

export interface Habit {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
  streak: number;
  lastCompletedAt?: number;
  archived: boolean;
  subTasks: SubTask[];
}

export interface HabitStats {
  total: number;
  completed: number;
  progress: number;
}
