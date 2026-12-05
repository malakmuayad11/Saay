import type { MemberDto } from "./MemberDto";

export interface GroupDto {
  groupId: number;
  isRequestedUserOwner: boolean;
  groupName: string;
  groupDescription: string | null;
  challengesCount: number;
  membersCount: number;
  challengesIDs: number[];
  members: MemberDto[];
}
