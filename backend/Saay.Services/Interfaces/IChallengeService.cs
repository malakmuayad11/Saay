using Saay.Infrastructure.DTOs.ChallengeDTOs;

namespace Saay.Services.Interfaces
{
    public interface IChallengeService
    {
        public Task<int?> AddChallengeAsync(AddChallengeDto addChallengeDto);

        public Task<bool>DoesChallengeExistAsync(int challengeId);

        public Task<int?> GetChallengeGroupIdAsync(int challengeId);   
        
        public Task<ChallengeDto> GetChallengeByIdAsync(int challengeId);

        public Task<List<ChallengeDto>> GetChallengesByGroupIdAsync(int groupId);
        public Task<ProgressDto> GetChallengeProgressAsync(int challengeId);
    }
}
