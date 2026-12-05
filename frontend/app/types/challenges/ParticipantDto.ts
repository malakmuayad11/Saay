import type { MemberDto } from "../groups/MemberDto";

export interface ParticipantDto extends MemberDto {
  progress: number;
}
