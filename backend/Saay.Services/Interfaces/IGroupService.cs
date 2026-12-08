using Saay.Infrastructure.DTOs.GroupDTOs;

namespace Saay.Services.Interfaces
{
    public interface IGroupService
    {
        public Task<int?> CreateGroupAsync(AddGroupDto addGroupDto);
        public Task<(bool? Success, string Message)> InviteUserToGroup(int groupId, string email);
        public Task<List<GroupDto>> GetUserGroupsAsync(int userId);
        public Task<bool?> DeleteGroupAsync(int groupId);
        public Task<bool> DoesGroupExist(int groupId);

        public Task<GroupDto?> GetGroupByIdAsync(int groupId, int userId);
    }
}
