using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Saay.Infrastructure.DTOs.ChallengeDTOs;
using Saay.Services.Interfaces;
using System.Security.Claims;

namespace Saay.API.Controllers
{
    [Authorize]
    [Route("api/saay/challenges")]
    [ApiController]
    public class ChallengesController : ControllerBase
    {
        private readonly IChallengeService _challengeService;
        private readonly ILogger<ChallengesController> _logger;
        private readonly IOwnershipAuthorizationService _ownershipAuthorizationService;
        private readonly IUserChallengeService _userChallengeService;   

        private readonly IUserChallengeLogService _userChallengeLogService;

        public ChallengesController(IChallengeService challengeService, ILogger<ChallengesController> logger,
            IOwnershipAuthorizationService ownershipAuthorizationService, IUserChallengeService userChallengeService,
            IUserChallengeLogService userChallengeLogService)
        {
            _challengeService = challengeService;
            _logger = logger;
            _ownershipAuthorizationService = ownershipAuthorizationService;
            _userChallengeService = userChallengeService;
            _userChallengeLogService = userChallengeLogService;
        }

        [EnableRateLimiting("CriticalOpsLimiter")]
        [HttpPost]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status403Forbidden)]
        public async Task<ActionResult<int>> CreateChallengeAsync(AddChallengeDto addChallengeDto)
        {
            string? userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int userId) ||
                !await _ownershipAuthorizationService.IsOwnerAsync(User, userId))
            {
                _logger.LogWarning("User {userId} attempted to create challenge without ownership.",
                    userId);
                return Forbid();
            }

            int? challengeId = await _challengeService.AddChallengeAsync(addChallengeDto);

            if (challengeId == null)
                return NotFound("Group does not exist.");

            return Ok(challengeId);
        }

        [EnableRateLimiting("CriticalOpsLimiter")]
        [HttpPost("join")]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status403Forbidden)]
        public async Task<IActionResult> JoinChallengeAsync(JoinChallengeDto joinChallengeDto)
        {

            if (!await _ownershipAuthorizationService.IsOwnerAsync(User, joinChallengeDto.UserId))
            {
                _logger.LogWarning("User {userId} attempted to join challenge without ownership.",
                    joinChallengeDto.UserId);
                return Forbid();
            }

            bool? result = await _userChallengeService.JoinChallenge(joinChallengeDto);

            if (result == null)
                return NotFound("Challenge or user does not exist.");

            if(result == false)
                return BadRequest("User is not a member of the group associated with the challenge.");

            return Ok(result);
        }

        [EnableRateLimiting("LightOpsLimiter")]
        [HttpGet("{groupId}")]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public async Task<ActionResult<ICollection<ChallengeDto>>> GetChallengesByGroupIdAsync(int groupId)
        {
            List<ChallengeDto> challenges = await _challengeService.GetChallengesByGroupIdAsync(groupId);
            if (challenges == null)
                return NotFound("Group does not exist.");
            return Ok(challenges);
        }

        [EnableRateLimiting("LightOpsLimiter")]
        [HttpGet("participants/{challengeId}")]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public async Task<ActionResult<ICollection<ParticipantDto>>> GetParticipantsByChallengeIdAsync(int challengeId)
        {
            List<ParticipantDto> participants = await _userChallengeService.GetParticipantsByChallengeIdAsync(challengeId);
            if (participants == null)
                return NotFound("Challenge does not exist.");
            return Ok(participants);
        }

        [EnableRateLimiting("CriticalOpsLimiter")]
        [HttpPost("mark-completed/{challengeId}/{dayNumber}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status429TooManyRequests)]
        public async Task<IActionResult> MarkChallengeAsCompletedTodayAsync(int challengeId, byte dayNumber)
        {
            int userId = int.Parse(
                User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            (bool? isMarked, string message) result = await _userChallengeLogService.MarkChallengeAsCompletedTodayAsync(challengeId, userId, dayNumber);
            if (result.isMarked == null)
                return NotFound("Challenge with the specified ID does not exist.");
            if (result.isMarked == false)
                return BadRequest(result.message);
            return Ok(await _challengeService.GetChallengeProgressAsync(challengeId));
        }
    }
}
