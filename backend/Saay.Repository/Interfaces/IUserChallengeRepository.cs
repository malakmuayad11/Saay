using Saay.Data.Entities;

namespace Saay.Repository.Interfaces
{
    public interface IUserChallengeRepository
    {
        public Task<int> AddUserChallengeAsync(UserChallenge userChallenge);
    }
}
