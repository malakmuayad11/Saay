using Saay.Data.Entities;
using Saay.Infrastructure.DTOs.ChallengeDTOs;
using Saay.Repository.Interfaces;
using Saay.Services.Interfaces;

namespace Saay.Services.Classes
{
    public class UserChallengeService : IUserChallengeService
    {
        private readonly IUserChallengeRepository _userChallengeRepository;
        private readonly IChallengeService _challengeService;
        private readonly IUserRepository _userRepository;
        private readonly IUserGroupRepository _userGroupRepository;
        public UserChallengeService(IUserChallengeRepository userChallengeRepository, IChallengeService challengeService, IUserRepository userRepository, IUserGroupRepository userGroupRepository)
        {
            _userChallengeRepository = userChallengeRepository;
            _challengeService = challengeService;
            _userRepository = userRepository;
            _userGroupRepository = userGroupRepository;
        }

        public async Task<List<ParticipantDto>> GetParticipantsByChallengeIdAsync(int challengeId)
        {
            if(!await _challengeService.DoesChallengeExistAsync(challengeId))
            {
                return null;
            }
            return await _userChallengeRepository.GetParticipantsByChallengeIdAsync(challengeId);
        }

        public async Task<bool?> JoinChallenge(JoinChallengeDto joinChallengeDto)
        {
            if(!await _userRepository.DoesUserExist(joinChallengeDto.UserId))
            {
                return null;
            }

            if(!await _challengeService.DoesChallengeExistAsync(joinChallengeDto.ChallengeId))
            {
                return null;
            }

            int? groupId = await _challengeService.GetChallengeGroupIdAsync(joinChallengeDto.ChallengeId);

            if(groupId == null)
            {
                return null;
            }

            if (!await _userGroupRepository.IsUserInGroupAsync(joinChallengeDto.UserId, groupId ?? 0))
            {
                return false;
            }

            return await _userChallengeRepository.AddUserChallengeAsync(new UserChallenge
            {
                UserId = joinChallengeDto.UserId,
                ChallengeId = joinChallengeDto.ChallengeId
            }) > 0;
        }
    }
}
