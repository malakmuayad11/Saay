using Saay.Data.Entities;
using Saay.Infrastructure.DTOs.ChallengeDTOs;

namespace Saay.Repository.Interfaces
{
    public interface IUserChallengeRepository
    {
        public Task<int?> AddUserChallengeAsync(UserChallenge userChallenge);

        public Task<List<ParticipantDto>> GetParticipantsByChallengeIdAsync(int challengeId);

    }
}
