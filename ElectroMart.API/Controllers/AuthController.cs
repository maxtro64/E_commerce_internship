using System.Security.Claims;
using ElectroMart.API.Helpers;
using ElectroMart.Core.DTOs;
using ElectroMart.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ElectroMart.API.Controllers;

/// <summary>
/// Authentication controller
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    /// <summary>
    /// Login with Google token
    /// </summary>
    [HttpPost("google-login")]
    [AllowAnonymous]
    public async Task<IActionResult> GoogleLogin([FromBody] LoginRequest request)
    {
        if (string.IsNullOrEmpty(request.GoogleToken))
        {
            return BadRequest(ApiResponse.ErrorResponse("Google token is required"));
        }

        var result = await _authService.GoogleLoginAsync(request);

        if (result == null)
        {
            return Unauthorized(ApiResponse.ErrorResponse("Invalid Google token"));
        }

        return Ok(ApiResponse.SuccessResponse(result, "Login successful"));
    }

    /// <summary>
    /// Get current user info
    /// </summary>
    [HttpGet("me")]
    [Authorize]
    public async Task<IActionResult> GetCurrentUser()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        
        if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
        {
            return Unauthorized(ApiResponse.ErrorResponse("Invalid token"));
        }

        var user = await _authService.GetUserByIdAsync(userId);

        if (user == null)
        {
            return NotFound(ApiResponse.ErrorResponse("User not found"));
        }

        return Ok(ApiResponse.SuccessResponse(user, "User retrieved successfully"));
    }
}
