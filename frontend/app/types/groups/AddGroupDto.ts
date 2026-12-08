export interface AddGroupDto {
  readonly userId: number;
  groupName: string;
  description: string | null;
}
