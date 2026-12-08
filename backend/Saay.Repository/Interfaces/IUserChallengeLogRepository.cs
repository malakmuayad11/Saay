namespace Saay.Repository.Interfaces
{
    public interface IUserChallengeLogRepository
    {
        public Task<bool?> MarkChallengeAsCompletedTodayAsync(int challengeId, int userId, byte dayNumber);
        public Task<short?> GetUserChallengeLogsCountAsync(int challengeId, int userId);
        public Task<bool?> IsUserChallengeLogCompletedAsync(int challengeId, int userId, byte dayNumber);

    }
}
