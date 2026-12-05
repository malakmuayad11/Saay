using Saay.Infrastructure.DTOs.ChallengeDTOs;

namespace Saay.Services.Interfaces
{
    public interface IUserChallengeService
    {
        public Task<bool?> JoinChallenge(JoinChallengeDto joinChallengeDto);
    }
}
