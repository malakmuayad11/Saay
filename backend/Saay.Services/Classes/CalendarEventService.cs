using Saay.Data.Entities;
using Saay.Infrastructure.DTOs.CalendarEventDTOs;
using Saay.Repository.Interfaces;
using Saay.Services.Interfaces;

namespace Saay.Services.Classes
{
    public class CalendarEventService : ICalendarEventService
    {
        private readonly ICalendarEventRepository _calendarEventRepository;
        private readonly IUserRepository _userRepository;

        public CalendarEventService(ICalendarEventRepository calendarEventRepository,
            IUserRepository userRepository)
        {
            _calendarEventRepository = calendarEventRepository;
            _userRepository = userRepository;
        }

        public async Task<bool?> AddCalendarEventAsync(AddCalendarEventDto addCalendarEventDto)
        {
            if (addCalendarEventDto == null)
                return null;

            if (addCalendarEventDto.EndDate < addCalendarEventDto.StartDate)
                return false;

            if (addCalendarEventDto.Color > 4)
                return false;

            if (!await _userRepository.DoesUserExist(addCalendarEventDto.UserId))
                return null;

            CalendarEvent calendarEvent = new CalendarEvent
            {
                UserId = addCalendarEventDto.UserId,
                Title = addCalendarEventDto.Title,
                StartDate = addCalendarEventDto.StartDate,
                EndDate = addCalendarEventDto.EndDate,
                Color = addCalendarEventDto.Color
            };

            return await _calendarEventRepository.AddCalendarEventAsync(calendarEvent);
        }

        public async Task<List<CalendarEventDto>?> GetUserCalendarEventsForRangeAsync(
            int userId,
            DateOnly startDate,
            DateOnly endDate)
        {
            if (endDate < startDate)
                return null;

            if (!await _userRepository.DoesUserExist(userId))
                return null;

            List<CalendarEvent> events = await _calendarEventRepository.GetUserEventsForRangeAsync(
                userId,
                startDate,
                endDate);

            return events.Select(e => new CalendarEventDto
            {
                CalendarEventId = e.CalendarEventId,
                Title = e.Title,
                StartDate = e.StartDate,
                EndDate = e.EndDate,
                Color = e.Color
            }).ToList();
        }

        public async Task<bool> IsCalendarEventOwner(int userId, int calendarEventId) =>
            await _calendarEventRepository.IsCalendarEventOwnerAsync(userId, calendarEventId);

        public async Task<bool?> UpdateCalendarEventAsync(UpdateCalendarEventDto updateCalendarEventDto) =>
            await _calendarEventRepository.UpdateCalendarEventAsync(new CalendarEvent
            {
                CalendarEventId = updateCalendarEventDto.CalendarEventId,
                Title = updateCalendarEventDto.Title,
                StartDate = updateCalendarEventDto.StartDate,
                EndDate = updateCalendarEventDto.EndDate,
                Color = updateCalendarEventDto.Color
            });
    }
}