namespace Saay.Services.Interfaces
{
    public interface IUserChallengeLogService
    {
        public Task<(bool? isMarked, string message)> MarkChallengeAsCompletedTodayAsync(int challengeId, int userId, byte dayNumber);
    }
}
