using Microsoft.AspNetCore.Authorization;
using Saay.Services.Interfaces;
using System.Security.Claims;

namespace Saay.Services.Classes
{
    public class OwnershipAuthorizationService : IOwnershipAuthorizationService
    {
        private readonly IAuthorizationService _authorizationService;

        public OwnershipAuthorizationService(IAuthorizationService authorizationService)
        {
            _authorizationService = authorizationService;
        }
        public async Task<bool> IsOwnerAsync(
        ClaimsPrincipal user,
        int resourceId)
        {
            AuthorizationResult result = await _authorizationService.AuthorizeAsync(
                user,
                resourceId,
                "UserOwner");

            return result.Succeeded;
        }

        public async Task<bool> IsEmailOwnerAsync(
        ClaimsPrincipal user,
        string email)
        {
            AuthorizationResult result = await _authorizationService.AuthorizeAsync(
                user,
                email,
                "EmailOwner");

            return result.Succeeded;
        }
        public async Task<bool> IsGoalOwner(
        ClaimsPrincipal user,
        int goalId)
        {
            AuthorizationResult result = await _authorizationService.AuthorizeAsync(
                user,
                goalId,
                "GoalOwner");

            return result.Succeeded;
        }

        public async Task<bool> IsHabitOwner(
        ClaimsPrincipal user,
        int habitId)
        {
            AuthorizationResult result = await _authorizationService.AuthorizeAsync(
                user,
                habitId,
                "HabitOwner");

            return result.Succeeded;
        }

        public async Task<bool> IsTaskOwner(
        ClaimsPrincipal user,
        int taskId)
        {
            AuthorizationResult result = await _authorizationService.AuthorizeAsync(
                user,
                taskId,
                "TaskOwner");

            return result.Succeeded;
        }

        public async Task<bool> IsGroupOwner(ClaimsPrincipal user, int groupId)
        {
            AuthorizationResult result = await _authorizationService.AuthorizeAsync(
                user,
                groupId,
                "GroupOwner");
            return result.Succeeded;
        }

        public async Task<bool> IsCalendarEventOwner(ClaimsPrincipal user, int calendarEventId)
        {
            AuthorizationResult result = await _authorizationService.AuthorizeAsync(
                user,
                calendarEventId,
                "CalendarEventOwner");
            return result.Succeeded;
        }

    }
}
