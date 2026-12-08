using Saay.Infrastructure.DTOs.ChallengeDTOs;
using Saay.Repository.Interfaces;
using Saay.Services.Interfaces;

namespace Saay.Services.Classes
{
    public class ChallengeService : IChallengeService
    {
        private readonly IChallengeRepository _challengeRepository;
        private readonly IGroupService _groupService;

        public ChallengeService(IChallengeRepository challengeRepository, IGroupService groupService)
        {
            _challengeRepository = challengeRepository;
            _groupService = groupService;
        }
        public async Task<int?> AddChallengeAsync(AddChallengeDto addChallengeDto)
        {
            if (!await _groupService.DoesGroupExist(addChallengeDto.GroupId))
            {
                return null; // Group does not exist
            }
            return await _challengeRepository.AddChallengeAsync(new Data.Entities.Challenge
            {
                GroupId = addChallengeDto.GroupId,
                Title = addChallengeDto.Title,
                Description = addChallengeDto.Description,
                StartDate = addChallengeDto.StartDate,
                EndDate = addChallengeDto.EndDate,
            }); 
        }

        public async Task<bool> DoesChallengeExistAsync(int challengeId) =>
            await _challengeRepository.DoesChallengeExistAsync(challengeId);

        public async Task<ChallengeDto> GetChallengeByIdAsync(int challengeId)
        {
            if(!await DoesChallengeExistAsync(challengeId)) return null;
            return await _challengeRepository.GetChallengeByIdAsync(challengeId);   
        }

        public async Task<int?> GetChallengeGroupIdAsync(int challengeId)
        {
            if(!await DoesChallengeExistAsync(challengeId))
            {
                return null;
            }

            return await _challengeRepository.GetChallengeGroupIdAsync(challengeId);
        }

        public async Task<ProgressDto> GetChallengeProgressAsync(int challengeId)
        {
            if (!await DoesChallengeExistAsync(challengeId)) return null;
            return await _challengeRepository.GetChallengeProgressAsync(challengeId);
        }

        public async Task<List<ChallengeDto>> GetChallengesByGroupIdAsync(int groupId)
        {
            if(!await _groupService.DoesGroupExist(groupId)) return null;
            return await _challengeRepository.GetChallengesByGroupIdAsync(groupId);
        }
    }
}
