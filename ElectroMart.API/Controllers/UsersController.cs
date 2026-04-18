using ElectroMart.API.Helpers;
using ElectroMart.Core.DTOs;
using ElectroMart.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ElectroMart.API.Controllers;

/// <summary>
/// Users controller (Admin only)
/// </summary>
[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class UsersController : ControllerBase
{
    private readonly IAdminService _adminService;

    public UsersController(IAdminService adminService)
    {
        _adminService = adminService;
    }

    /// <summary>
    /// Get all users
    /// </summary>
    [HttpGet]
    public async Task<IActionResult> GetUsers()
    {
        var users = await _adminService.GetAllUsersAsync();
        return Ok(ApiResponse.SuccessResponse(users, "Users retrieved successfully"));
    }

    /// <summary>
    /// Get user by ID
    /// </summary>
    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetUser(Guid id)
    {
        var user = await _adminService.GetUserByIdAsync(id);

        if (user == null)
        {
            return NotFound(ApiResponse.ErrorResponse("User not found"));
        }

        return Ok(ApiResponse.SuccessResponse(user, "User retrieved successfully"));
    }

    /// <summary>
    /// Update user role
    /// </summary>
    [HttpPut("{id:guid}/role")]
    public async Task<IActionResult> UpdateUserRole(Guid id, [FromBody] UpdateUserRoleRequest request)
    {
        var user = await _adminService.UpdateUserRoleAsync(id, request);

        if (user == null)
        {
            return NotFound(ApiResponse.ErrorResponse("User or role not found"));
        }

        return Ok(ApiResponse.SuccessResponse(user, "User role updated successfully"));
    }
}
