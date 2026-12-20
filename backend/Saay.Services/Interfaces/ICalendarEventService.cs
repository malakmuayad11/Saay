using Saay.Infrastructure.DTOs.CalendarEventDTOs;

namespace Saay.Services.Interfaces
{
    public interface ICalendarEventService
    {
        public Task<List<CalendarEventDto>?> GetUserCalendarEventsForRangeAsync(int userId, DateOnly startDate, DateOnly endDate);
        public Task<bool?> AddCalendarEventAsync(AddCalendarEventDto addCalendarEventDto);
        public Task<bool?> UpdateCalendarEventAsync(UpdateCalendarEventDto updateCalendarEventDto);
        public Task<bool> IsCalendarEventOwner(int userId, int calendarEventId);
    }
}
