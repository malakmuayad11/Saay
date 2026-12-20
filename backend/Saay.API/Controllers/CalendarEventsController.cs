using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Saay.Infrastructure.DTOs.CalendarEventDTOs;
using Saay.Services.Interfaces;
using System.Security.Claims;

namespace Saay.API.Controllers
{
    [Route("api/saay/calendar-events")]
    [ApiController]
    [Authorize]
    public class CalendarEventsController : ControllerBase
    {
        private readonly ICalendarEventService _calendarEventService;
        private readonly IOwnershipAuthorizationService _ownershipAuthorizationService;
        private readonly ILogger<CalendarEventsController> _logger;

        public CalendarEventsController(ICalendarEventService calendarEventService, 
            IOwnershipAuthorizationService ownershipAuthorizationService, ILogger<CalendarEventsController> logger)
        {
            _calendarEventService = calendarEventService;
            _ownershipAuthorizationService = ownershipAuthorizationService;
            _logger = logger;
        }

        [HttpPost]
        [EnableRateLimiting("CriticalOpsLimiter")]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status403Forbidden)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> AddCalendarEvent(AddCalendarEventDto addCalendarEventDto)
        {
            if (!await _ownershipAuthorizationService.IsOwnerAsync(User, addCalendarEventDto.UserId))
            {
                _logger.LogWarning("User {userId} attmpted to update mission without ownership.",
                   addCalendarEventDto.UserId);
                return Forbid();
            }

            if (addCalendarEventDto.StartDate > addCalendarEventDto.EndDate)
                return BadRequest("Start date should come before end date.");

            bool? result = await _calendarEventService.AddCalendarEventAsync(addCalendarEventDto);

            if (result == null)
                return NotFound("User not found");

            if (result == false)
                return StatusCode(StatusCodes.Status500InternalServerError, "Failed to send add calendar event.");

            return Ok(true);
        }

        [HttpGet("{startDate}/{endDate}")]
        [EnableRateLimiting("LightOpsLimiter")]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status403Forbidden)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        [ProducesResponseType(StatusCodes.Status200OK)]
        public async Task<IActionResult> GetUserCalendarEventsForRange(DateOnly startDate, DateOnly endDate)
        {
            string? userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (!int.TryParse(userIdClaim, out int userId))
                return Unauthorized();

            if (!await _ownershipAuthorizationService.IsOwnerAsync(User, userId))
            {
                _logger.LogWarning("User {userId} get calendar events without ownership.",
                   userId);
                return Forbid();
            }

            List<CalendarEventDto> events = await _calendarEventService
                .GetUserCalendarEventsForRangeAsync(userId, startDate, endDate);

            if (events == null)
                return BadRequest("User not found.");

            return Ok(events);
        }

        [HttpPut]
        [EnableRateLimiting("CriticalOpsLimiter")]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status403Forbidden)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> UpdateCalendarEvent(UpdateCalendarEventDto updateCalendarEventDto)
        {
            string? userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (!int.TryParse(userIdClaim, out int userId))
                return Unauthorized();

            if (!await _ownershipAuthorizationService.IsCalendarEventOwner(User, updateCalendarEventDto.CalendarEventId))
            {
                _logger.LogWarning("User {userId} attmpted to update clanedar event without ownership.",
                   userId);
                return Forbid();
            }

            if (updateCalendarEventDto.StartDate > updateCalendarEventDto.EndDate)
                return BadRequest("Start date should come before end date.");

            bool? result = await _calendarEventService.UpdateCalendarEventAsync(updateCalendarEventDto);

            if (result == null)
                return NotFound("Calendar Event not found");

            if (result == false)
                return StatusCode(StatusCodes.Status500InternalServerError, "Failed to send add calendar event.");

            return Ok(true);
        }
    }
}