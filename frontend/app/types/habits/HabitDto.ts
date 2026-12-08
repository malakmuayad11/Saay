export interface HabitDto {
  readonly habitId: number;
  readonly userId: number;
  title: string;
  reasonForHabit?: string;
  steps?: string;
  targetDuration: number;
  habitStartDate: string;
}
