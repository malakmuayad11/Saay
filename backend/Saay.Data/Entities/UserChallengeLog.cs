namespace Saay.Data.Entities;

public class UserChallengeLog
{
    public int LogId { get; set; }
    public int UserChallengeId { get; set; }
    public byte DayNumber { get; set; }
    public bool IsDone { get; set; }
    public virtual UserChallenge UserChallenge { get; set; } = null!;
}