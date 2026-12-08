import type { MemberDto } from "./MemberDto";

export interface GroupDto {
  readonly groupId: number;
  readonly isRequestedUserOwner: boolean;
  groupName: string;
  groupDescription: string | null;
  challengesCount: number;
  membersCount: number;
  challengesIDs: number[];
  members: MemberDto[];
}
