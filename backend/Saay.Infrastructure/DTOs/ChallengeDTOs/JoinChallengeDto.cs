using System.ComponentModel.DataAnnotations;

namespace Saay.Infrastructure.DTOs.ChallengeDTOs
{
    public class JoinChallengeDto
    {
        [Required]
        [Range(0, int.MaxValue, ErrorMessage = "ChallengeId must be a positive integer.")]
        public int ChallengeId { get; set; }

        [Required]
        [Range(0, int.MaxValue, ErrorMessage = "UserId must be a positive integer.")]
        public int UserId { get; set; }
    }
}
