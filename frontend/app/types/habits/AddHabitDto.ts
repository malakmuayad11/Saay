export interface AddHabitDto {
  readonly userId: number;
  title: string;
  reasonForHabit: string;
  steps: string;
  targetDuration: number;
}
