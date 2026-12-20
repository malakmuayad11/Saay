namespace Saay.Data.Entities
{
    public class CalendarEvent
    {
        public int CalendarEventId { get; set; }

        public int UserId { get; set; }

        public string Title { get; set; } = string.Empty;

        public DateOnly StartDate { get; set; }

        public DateOnly EndDate { get; set; }

        public byte Color { get; set; }

        public User User { get; set; } = null!;
    }
}