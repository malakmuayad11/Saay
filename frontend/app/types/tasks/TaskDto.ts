export interface TaskDto {
  readonly taskId: number;
  readonly taskCategoryTitle: string;
  title: string;
  isDone: boolean;
  dueDate: string;
  dueTime: string | null;
  goalTitle: string | null;
}
