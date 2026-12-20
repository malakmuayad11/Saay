using Saay.Data.Entities;

namespace Saay.Repository.Interfaces
{
    public interface ICalendarEventRepository
    {
        public Task<List<CalendarEvent>> GetUserEventsForRangeAsync(int userId, DateOnly startDate, DateOnly endDate);

        public Task<bool> AddCalendarEventAsync(CalendarEvent calendarEvent);

        public Task<bool?> UpdateCalendarEventAsync(CalendarEvent calendarEvent);

        public Task<bool> IsCalendarEventOwnerAsync(int userId, int calendarEventId);
    }
}
