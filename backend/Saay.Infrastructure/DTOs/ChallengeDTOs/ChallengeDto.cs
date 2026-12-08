using Saay.Infrastructure.DTOs.GroupDTOs;

namespace Saay.Infrastructure.DTOs.ChallengeDTOs
{

    public class ParticipantDto : MemberDto
    {
        public byte Progress { get; set; }
    }
    public class ChallengeDto
    {
        public int ChallengeId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public DateOnly StartDate { get; set; }
        public DateOnly EndDate { get; set; }
        public List<ParticipantDto> Participants { get; set; } = new List<ParticipantDto>();
        public byte OverallProgress => (byte) (Participants.Count > 0
            ? (byte)Participants.Sum(p => p.Progress) / (byte)Participants.Count
            : 0);
    }
}
