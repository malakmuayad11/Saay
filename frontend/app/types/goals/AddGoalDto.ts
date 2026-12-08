interface AddGoalDto {
  readonly userId: number;
  goalCategoryId: number;
  title: string;
  timeFrame: number;
  deadline: string;
}
