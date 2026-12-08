using Saay.Infrastructure.DTOs.ChallengeDTOs;

namespace Saay.Services.Interfaces
{
    public interface IUserChallengeService
    {
        public Task<bool?> JoinChallenge(JoinChallengeDto joinChallengeDto);

        public Task<List<ParticipantDto>> GetParticipantsByChallengeIdAsync(int challengeId);
    }
}
