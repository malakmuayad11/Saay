using Microsoft.EntityFrameworkCore;
using Saay.Data;
using Saay.Data.Entities;
using Saay.Infrastructure.DTOs.ChallengeDTOs;
using Saay.Repository.Interfaces;

namespace Saay.Repository.Classes
{
    public class UserChallengeRepository : IUserChallengeRepository
    {
        private readonly SaayContext _context;
        public UserChallengeRepository(SaayContext context)
        {
            _context = context;
        }
        public async Task<int?> AddUserChallengeAsync(UserChallenge userChallenge)
        {
            await using var transaction = await _context.Database.BeginTransactionAsync();

            _context.UsersChallenges.Add(userChallenge);

            UserChallengeLog newUserChallengeLog = new UserChallengeLog
            {
                UserChallenge = userChallenge,
                DayNumber = 1,
                IsDone = false
            };

            _context.UsersChallengesLogs.Add(newUserChallengeLog);

            if (await _context.SaveChangesAsync() > 0)
            {
                await transaction.CommitAsync();
                return userChallenge.UserChallengeId;
            }

            await transaction.RollbackAsync();
            return null;
        }

        public async Task<List<ParticipantDto>> GetParticipantsByChallengeIdAsync(int challengeId) =>
            await _context.UsersChallenges
            .Where(uc => uc.ChallengeId == challengeId)
            .Select(uc => new ParticipantDto
            {
                UserId = uc.UserId,
                FullName = uc.User.FirstName + " " + uc.User.LastName,
                ProfilePictureUrl = uc.User.ProfilePictureUrl,
                Progress = (byte)(uc.Logs.Any()
                                ? (double)uc.Logs.Count(log =>
                                    log.IsDone &&
                                    log.UserChallenge.ChallengeId == uc.ChallengeId)
                                    / uc.Logs.Count(log =>
                                        log.UserChallenge.ChallengeId == uc.ChallengeId) * 100
                                : 0)

            }).ToListAsync();
    }
}
