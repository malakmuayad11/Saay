export interface AddChallengeDto {
  groupId: number;
  title: string;
  description: string | null;
  startDate: string;
  endDate: string;
}
