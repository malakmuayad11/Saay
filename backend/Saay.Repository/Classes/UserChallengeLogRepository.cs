using Microsoft.EntityFrameworkCore;
using Saay.Data;
using Saay.Data.Entities;
using Saay.Repository.Interfaces;

namespace Saay.Repository.Classes
{
    public class UserChallengeLogRepository : IUserChallengeLogRepository
    {
        private readonly SaayContext _context;

        public UserChallengeLogRepository(SaayContext context)
        {
            _context = context;
        }
        public async Task<bool?> MarkChallengeAsCompletedTodayAsync(int challengeId, int userId, byte dayNumber)
        {
            UserChallengeLog challengeLog;

            // because a challenge log is already created for the first day of a challenge, we need to update it instead of creating a new one
            if (dayNumber == 1)
            {
                challengeLog = await _context.UsersChallengesLogs
                    .FirstOrDefaultAsync(uchl => uchl.UserChallenge.ChallengeId == challengeId && uchl.UserChallenge.UserId == userId && uchl.DayNumber == dayNumber);

                if(challengeLog == null)
                {
                    return null;
                }   

                challengeLog.IsDone = true;

                return await _context.SaveChangesAsync() >= 0;
            }

            int userChallengeId = await _context.UsersChallenges
                .Where(uc => uc.ChallengeId == challengeId && uc.UserId == userId)
                .Select(uc => uc.UserChallengeId)
                .FirstOrDefaultAsync();

            if(userChallengeId == 0)
            {
                return null;
            }

            challengeLog = new UserChallengeLog
            {
                UserChallengeId = userChallengeId,
                DayNumber = dayNumber,
                IsDone = true
            };

            _context.UsersChallengesLogs.Add(challengeLog);
            return await _context.SaveChangesAsync() >= 0;
        }

        public async Task<short?> GetUserChallengeLogsCountAsync(int challengeId, int userId)
        {
            return await _context.UsersChallenges
                .Where(uc => uc.ChallengeId == challengeId && uc.UserId == userId)
                .Select(uc => (short?)uc.Logs.Count())
                .FirstOrDefaultAsync();
        }

        public async Task<bool?> IsUserChallengeLogCompletedAsync(int challengeId, int userId, byte dayNumber) =>
            await _context.UsersChallengesLogs
                .AnyAsync(uchl => uchl.UserChallenge.ChallengeId == challengeId
                && uchl.UserChallenge.UserId == userId
                && uchl.DayNumber == dayNumber
                && uchl.IsDone);

    }
}
