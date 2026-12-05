using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Saay.Infrastructure.DTOs.ChallengeDTOs;
using Saay.Services.Interfaces;
using System.Security.Claims;

namespace Saay.API.Controllers
{
    [Route("api/saay/challenges")]
    [ApiController]
    public class ChallengesController : ControllerBase
    {
        private readonly IChallengeService _challengeService;
        private readonly ILogger<ChallengesController> _logger;
        private readonly IOwnershipAuthorizationService _ownershipAuthorizationService;

        private readonly IUserChallengeService _userChallengeService;   

        public ChallengesController(IChallengeService challengeService, ILogger<ChallengesController> logger,
            IOwnershipAuthorizationService ownershipAuthorizationService, IUserChallengeService userChallengeService)
        {
            _challengeService = challengeService;
            _logger = logger;
            _ownershipAuthorizationService = ownershipAuthorizationService;
            _userChallengeService = userChallengeService;
        }

        [Authorize]
        [HttpPost]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status403Forbidden)]
        public async Task<IActionResult> CreateChallengeAsync(AddChallengeDto addChallengeDto)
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

        [Authorize]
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

        [Authorize]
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
    }
}
