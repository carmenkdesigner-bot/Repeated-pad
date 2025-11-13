export interface BaseItem {
  id: string;
  text: string;
}

export interface Task extends BaseItem {
  isRecurring: true;
  dueDate: string;
  lastCompleted: string | null;
  repeatDays: number;
}

export interface Note extends BaseItem {
  isRecurring: false;
}

export type Item = Task | Note;


export interface Activity {
  name: string;
  description: string;
  details?: string;
}

export interface WeekendPlan {
  title: string;
  friendSuggestion: string;
  morningActivity: Activity;
  lunchSpot: Activity;
  afternoonActivity: Activity;
}
