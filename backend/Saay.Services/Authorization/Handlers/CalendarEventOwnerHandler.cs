using Microsoft.AspNetCore.Authorization;
using Saay.Services.Authorization.Requirements;
using Saay.Services.Interfaces;
using System.Security.Claims;

namespace Saay.Services.Authorization.Handlers
{
    public class CalendarEventOwnerHandler
        : AuthorizationHandler<CalendarEventOwnerRequirement, int>
    {
        private readonly ICalendarEventService _calendarEventService;

        public CalendarEventOwnerHandler(
            ICalendarEventService calendarEventService)
        {
            _calendarEventService = calendarEventService;
        }

        protected override async Task HandleRequirementAsync(
            AuthorizationHandlerContext context,
            CalendarEventOwnerRequirement requirement,
            int calendarEventId)
        {
            string? userId = context.User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (int.TryParse(userId, out int authenticatedUserId) &&
                await _calendarEventService.IsCalendarEventOwner(
                    authenticatedUserId,
                    calendarEventId))
            {
                context.Succeed(requirement);
            }
        }
    }
}