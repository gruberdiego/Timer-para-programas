export interface TimerItem {
  id: number;
  name: string;
  duration: number; // in seconds
  completedDuration?: number; // in seconds
}