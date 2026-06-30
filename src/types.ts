export type UserRole = 'student' | 'professional' | 'entrepreneur' | 'other';
export type EnergyPattern = 'morning_person' | 'night_owl' | 'steady_energy';
export type UrgencyLevel = 'critical' | 'high' | 'medium' | 'low';
export type ImportanceLevel = 'high' | 'medium' | 'low';
export type TaskStatus = 'pending' | 'in_progress' | 'completed';
export type ScheduleItemType = 'task' | 'calendar_event' | 'break' | 'buffer';

export interface UserProfile {
  name: string;
  role: UserRole;
  focusHoursStart: string; // e.g., "09:00"
  focusHoursEnd: string; // e.g., "17:00"
  energyPattern: EnergyPattern;
}

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface AIActionPlan {
  quickstart: string; // "First 10 Minutes" super low-friction start
  draftTemplate: string; // Auto-generated starter template, message, or skeleton
  steps: string[]; // Structured step-by-step execution path
  estimatedTimeMinutes: number;
  motivationTip: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  deadline: string; // ISO datetime or date string
  urgency: UrgencyLevel;
  importance: ImportanceLevel;
  status: TaskStatus;
  subtasks: SubTask[];
  aiPlan: AIActionPlan | null;
  category: string;
  createdAt: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: string; // e.g., "10:00" or ISO string
  end: string; // e.g., "11:30" or ISO string
  isSimulated: boolean;
}

export interface ScheduleItem {
  id: string;
  timeSlot: string; // e.g., "09:00 - 10:15"
  activity: string;
  type: ScheduleItemType;
  taskId: string | null; // associated task id if type is 'task'
  durationMinutes: number;
  energyRequired: 'high' | 'medium' | 'low';
}

export interface DBState {
  profile: UserProfile;
  tasks: Task[];
  calendar: CalendarEvent[];
  schedule: ScheduleItem[];
}
