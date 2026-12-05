using Saay.Infrastructure.Validation;
using System.ComponentModel.DataAnnotations;

namespace Saay.Infrastructure.DTOs.ChallengeDTOs
{
    public class AddChallengeDto
    {
        [Required]
        [Range(1, int.MaxValue, ErrorMessage = "GroupId must be a positive integer.")]
        public int GroupId { get; set; }

        [Required]
        [MaxLength(100, ErrorMessage = "Title cannot exceed 100 characters.")]
        public string Title { get; set; }

        [MaxLength(200, ErrorMessage = "Description cannot exceed 200 characters.")]
        public string? Description { get; set; }
        
        [Required]
        [FutureDate(ErrorMessage = "StartDate must be a future date.")]
        public DateOnly StartDate { get; set; }

        [Required]
        [FutureDate(ErrorMessage = "EndDate must be a future date.")]
        public DateOnly EndDate { get; set; }   
    }
}
