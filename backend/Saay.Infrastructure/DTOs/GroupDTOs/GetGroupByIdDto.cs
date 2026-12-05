using Saay.Infrastructure.DTOs.ChallengeDTOs;

namespace Saay.Infrastructure.DTOs.GroupDTOs
{
    internal class GetGroupByIdDto : GroupDto
    {
        List<ChallengeDto> Challenges { get; set; } = new List<ChallengeDto>();
    }
}
