namespace Saay.Data.Entities;

public class UserChallenge
{
    public int UserChallengeId { get; set; }
    public int UserId { get; set; }
    public int ChallengeId { get; set; }
    public DateOnly JoinedAt { get; set; }
    public virtual User User { get; set; } = null!;
    public virtual Challenge Challenge { get; set; } = null!;
    public virtual ICollection<UserChallengeLog> Logs { get; set; } = new List<UserChallengeLog>();
}
