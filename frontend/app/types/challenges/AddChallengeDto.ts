export interface AddChallengeDto {
  readonly groupId: number;
  title: string;
  description: string | null;
  startDate: string;
  endDate: string;
}
