namespace Saay.Infrastructure.DTOs.ChallengeDTOs
{
    public class ProgressDto
    {
        public byte OverallProgress { get; set; }
        public List<byte>ParticipantsProgress { get; set; } = new List<byte>();
    }
}
