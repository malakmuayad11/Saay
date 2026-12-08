export interface Goal {
  readonly goalId: number;
  categoryTitle: string;
  title: string;
  timeFrame: string;
  deadline: Date;
  isDone: boolean;
}
