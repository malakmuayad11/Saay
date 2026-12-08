using Microsoft.EntityFrameworkCore;
using Saay.Data;
using Saay.Data.Entities;
using Saay.Infrastructure.DTOs.ChallengeDTOs;
using Saay.Repository.Interfaces;

namespace Saay.Repository.Classes
{
    public class ChallengeRepository : IChallengeRepository
    {
        private readonly SaayContext _context;

        public ChallengeRepository(SaayContext context)
        {
            _context = context;
        }
        public async Task<int> AddChallengeAsync(Challenge challenge)
        {
            _context.Challenges.Add(challenge);
            await _context.SaveChangesAsync();
            return challenge.ChallengeId;
        }

        public async Task<bool> DoesChallengeExistAsync(int challengeId) => 
            await _context.Challenges.AnyAsync(c => c.ChallengeId == challengeId);

        public async Task<ChallengeDto> GetChallengeByIdAsync(int challengeId) =>
            await _context.Challenges
                .Where(c => c.ChallengeId == challengeId)
                .Select(c => new ChallengeDto
                {
                    ChallengeId = c.ChallengeId,
                    Title = c.Title,
                    Description = c.Description,
                    StartDate = c.StartDate,
                    EndDate = c.EndDate,
                    Participants = c.UsersChallenges.Where(uc => uc.ChallengeId == challengeId)
                    .Select(m => new ParticipantDto
                    {
                        UserId = m.UserId,
                        FullName = m.User.FirstName + " " + m.User.LastName,
                        ProfilePictureUrl = m.User.ProfilePictureUrl
                    }).ToList()
                }).FirstOrDefaultAsync();

        public async Task<short?> GetChallengeDurationAsync(int challengeId)
        {
            Challenge challenge = await _context.Challenges.FindAsync(challengeId);
            return challenge != null 
                ? (short?)(challenge.EndDate.DayNumber - challenge.StartDate.DayNumber)
                : null;
        }

        public async Task<int?> GetChallengeGroupIdAsync(int challengeId) =>
            await _context.Challenges
                .Where(c => c.ChallengeId == challengeId)
                .Select(c => (int?)c.GroupId)
                .FirstOrDefaultAsync();

        public async Task<ProgressDto> GetChallengeProgressAsync(int challengeId)
        {
            List<byte> participantsProgress = await _context.UsersChallenges
                .Where(uc => uc.ChallengeId == challengeId)
                .Select(uc => (byte)(
                    uc.Logs.Any()
                        ? (double)uc.Logs.Count(log => log.IsDone)
                            / uc.Logs.Count() * 100
                        : 0
                ))
                .ToListAsync();

            return new ProgressDto
            {
                ParticipantsProgress = participantsProgress,

                OverallProgress = participantsProgress.Count > 0
                    ? (byte)participantsProgress.Average(p => (double)p)
                    : (byte)0
            };
        }

        public async Task<List<ChallengeDto>> GetChallengesByGroupIdAsync(int groupId)
        {
            return await _context.Challenges
                .Where(c => c.GroupId == groupId)
                .Select(c => new ChallengeDto
                {
                    ChallengeId = c.ChallengeId,
                    Title = c.Title,
                    Description = c.Description,
                    StartDate = c.StartDate,
                    EndDate = c.EndDate,

                    Participants = c.UsersChallenges
                        .Select(m => new ParticipantDto
                        {
                            UserId = m.UserId,
                            FullName = m.User.FirstName + " " + m.User.LastName,
                            ProfilePictureUrl = m.User.ProfilePictureUrl,

                            Progress = (byte)(m.Logs.Any()
                                ? (double)m.Logs.Count(log =>
                                    log.IsDone &&
                                    log.UserChallenge.ChallengeId == c.ChallengeId)
                                    / m.Logs.Count(log =>
                                        log.UserChallenge.ChallengeId == c.ChallengeId) * 100
                                : 0)
                        }).ToList(),
                })
                .ToListAsync();
        }
    }
}
