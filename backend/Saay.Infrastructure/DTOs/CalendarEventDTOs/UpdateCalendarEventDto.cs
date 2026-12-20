using Saay.Infrastructure.Validation;
using System.ComponentModel.DataAnnotations;

namespace Saay.Infrastructure.DTOs.CalendarEventDTOs
{
    public class UpdateCalendarEventDto
    {
        [Required]
        [Range(1, int.MaxValue, ErrorMessage = "Calendar Event ID should be a positive integer.")]
        public int CalendarEventId { get; set; }
        
        [Required]
        [StringLength(150, ErrorMessage = "Title should not exceed 150 characters.")]
        public string Title { get; set; }

        [Required]
        [FutureDate(ErrorMessage = "Start date should be today or in the future.")]
        public DateOnly StartDate { get; set; }

        [Required]
        [FutureDate(ErrorMessage = "End date should be today or in the future.")]
        public DateOnly EndDate { get; set; }

        [Required]
        [Range(0, 3, ErrorMessage = "Color should be between 0 and 3.")]
        public byte Color { get; set; }
    }
}
