using Microsoft.EntityFrameworkCore;
using Saay.Data;
using Saay.Data.Entities;
using Saay.Repository.Interfaces;

namespace Saay.Repository.Classes
{
    public class CalendarEventRepository : ICalendarEventRepository
    {
        private readonly SaayContext _context;

        public CalendarEventRepository(SaayContext context)
        {
            _context = context;
        }

        public async Task<bool> AddCalendarEventAsync(CalendarEvent calendarEvent)
        {
            await _context.CalendarEvents.AddAsync(calendarEvent);

            return await _context.SaveChangesAsync() > 0;
        }

        public async Task<List<CalendarEvent>> GetUserEventsForRangeAsync(
            int userId,
            DateOnly startDate,
            DateOnly endDate)
        {
            return await _context.CalendarEvents
                .AsNoTracking()
                .Where(e =>
                    e.UserId == userId &&
                    e.StartDate <= endDate &&
                    e.EndDate >= startDate)
                .OrderBy(e => e.StartDate)
                .ToListAsync();
        }

        public async Task<bool> IsCalendarEventOwnerAsync(int userId, int calendarEventId) =>
            await _context.CalendarEvents.AnyAsync(c => c.CalendarEventId == calendarEventId && userId == c.UserId);
        public async Task<bool?> UpdateCalendarEventAsync(CalendarEvent updatedCalendarEvent)
        {
            CalendarEvent originalCalendarEvent = await _context.CalendarEvents.FindAsync(updatedCalendarEvent.CalendarEventId);

            if (originalCalendarEvent == null) return null;

            originalCalendarEvent.Title = updatedCalendarEvent.Title;
            originalCalendarEvent.StartDate = updatedCalendarEvent.StartDate;
            originalCalendarEvent.EndDate = updatedCalendarEvent.EndDate;
            originalCalendarEvent.Color = updatedCalendarEvent.Color;

            return await _context.SaveChangesAsync() > 0;
        }
    }
}