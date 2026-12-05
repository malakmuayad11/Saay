using Saay.Data;
using Saay.Data.Entities;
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
        public async Task<int> AddUserChallengeAsync(UserChallenge userChallenge)
        {
            _context.UsersChallenges.Add(userChallenge);
            await _context.SaveChangesAsync();
            return userChallenge.UserChallengeId;
        }
    }
}
