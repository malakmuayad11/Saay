import type { ParticipantDto } from "./ParticipantDto";

export interface ChallengeDto {
  readonly challengeId: number;
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  participants: ParticipantDto[];
  overallProgress: number;
}
