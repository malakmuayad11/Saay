namespace Saay.Infrastructure.DTOs.CalendarEventDTOs
{
    public class CalendarEventDto
    {
        public int CalendarEventId { get; set; }
        public string Title { get; set; }
        public DateOnly StartDate { get; set; }
        public DateOnly EndDate { get; set; }
        public byte Color { get; set; }
    }
}
