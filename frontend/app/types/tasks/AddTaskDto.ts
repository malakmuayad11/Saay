export interface AddTaskDto {
  readonly userId: number;
  readonly taskCategoryId: number;
  title: string;
  repetition: number;
  dueDate: string;
  dueTime: string | null;
  prayerNumber?: number;
  goalId?: number;
}
