using Saay.Data.Entities;
using Saay.Infrastructure.DTOs.ChallengeDTOs;

namespace Saay.Repository.Interfaces
{
    public interface IChallengeRepository
    {
        public Task<int> AddChallengeAsync(Challenge challenge);

        public Task<bool> DoesChallengeExistAsync(int challengeId);

        public Task<int?> GetChallengeGroupIdAsync(int challengeId);

        public Task<ChallengeDto> GetChallengeByIdAsync(int challengeId);

        public Task<List<ChallengeDto>> GetChallengesByGroupIdAsync(int groupId);

        public Task<short?> GetChallengeDurationAsync(int challengeId);

        public Task<ProgressDto> GetChallengeProgressAsync(int challengeId);
    }
}
