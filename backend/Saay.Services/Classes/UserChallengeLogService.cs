using Saay.Repository.Interfaces;
using Saay.Services.Interfaces;

namespace Saay.Services.Classes
{
    public class UserChallengeLogService : IUserChallengeLogService
    {
        private readonly IUserChallengeLogRepository _userChallengeLogRepository;
        private readonly IChallengeRepository _challengeRepository;

        public UserChallengeLogService(IUserChallengeLogRepository userChallengeLogRepository,
            IChallengeRepository challengeService)
        {
            _userChallengeLogRepository = userChallengeLogRepository;
            _challengeRepository = challengeService;
        }
        public async Task<(bool? isMarked, string message)> MarkChallengeAsCompletedTodayAsync(int challengeId, int userId, byte dayNumber)
        {
            if (!await _challengeRepository.DoesChallengeExistAsync(challengeId))
                return (null, "Challenge does not exist");

            short? duration = await _challengeRepository.GetChallengeDurationAsync(challengeId);

            if (duration == null)
                return (null, "Challenge does not exist");

            short? logsCount = await _userChallengeLogRepository.GetUserChallengeLogsCountAsync(challengeId, userId);

            if (duration <= logsCount)
                return (false, "Target duration exceeded");

            if (await _userChallengeLogRepository.IsUserChallengeLogCompletedAsync(challengeId, userId, dayNumber) == true)
                return (false, "Challenge already marked as completed today");

            return (await _userChallengeLogRepository.MarkChallengeAsCompletedTodayAsync(challengeId, userId, dayNumber), "Challenge  marked as completed today");
        }
    }
}
