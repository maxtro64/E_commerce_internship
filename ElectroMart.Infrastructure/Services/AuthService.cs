using System.Net.Http.Headers;
using System.Security.Claims;
using System.Text.Json;
using ElectroMart.Core.DTOs;
using ElectroMart.Core.Entities;
using ElectroMart.Core.Interfaces;
using ElectroMart.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

namespace ElectroMart.Infrastructure.Services;

/// <summary>
/// Authentication service implementation
/// </summary>
public class AuthService : IAuthService
{
    private readonly IUserRepository _userRepository;
    private readonly IRoleRepository _roleRepository;
    private readonly ElectroMartDbContext _context;
    private readonly IJwtHelper _jwtHelper;
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly IConfiguration _configuration;

    private static readonly HashSet<string> AdminEmails = new(StringComparer.OrdinalIgnoreCase)
    {
        "admin@gmail.com",
        "admin@electromart.com",
        "shivam21102056@gmail.com"
    };

    public AuthService(
        IUserRepository userRepository,
        IRoleRepository roleRepository,
        ElectroMartDbContext context,
        IJwtHelper jwtHelper,
        IHttpClientFactory httpClientFactory,
        IConfiguration configuration)
    {
        _userRepository = userRepository;
        _roleRepository = roleRepository;
        _context = context;
        _jwtHelper = jwtHelper;
        _httpClientFactory = httpClientFactory;
        _configuration = configuration;
    }

    public async Task<LoginResponse?> GoogleLoginAsync(LoginRequest request)
    {
        if (string.IsNullOrEmpty(request.GoogleToken))
        {
            return null;
        }

        var googleUserInfo = await ValidateGoogleTokenAsync(request.GoogleToken);
        if (googleUserInfo == null)
        {
            return null;
        }

        var user = await _userRepository.GetByGoogleIdAsync(googleUserInfo.GoogleId);
        
        if (user == null)
        {
            user = await _userRepository.GetByEmailAsync(googleUserInfo.Email);
            
            if (user != null)
            {
                user.GoogleId = googleUserInfo.GoogleId;
                user.ImageUrl = googleUserInfo.ImageUrl;
                user.UpdatedAt = DateTime.UtcNow;
                _userRepository.Update(user);
            }
            else
            {
                var assignedRoleName = AdminEmails.Contains(googleUserInfo.Email) ? "Admin" : "User";
                var userRole = await _roleRepository.GetByNameAsync(assignedRoleName);
                
                user = new User
                {
                    Id = Guid.NewGuid(),
                    Email = googleUserInfo.Email,
                    Name = googleUserInfo.Name,
                    GoogleId = googleUserInfo.GoogleId,
                    ImageUrl = googleUserInfo.ImageUrl,
                    RoleId = userRole?.Id ?? 1,
                    CreatedAt = DateTime.UtcNow
                };
                await _userRepository.AddAsync(user);
            }
        }
        else
        {
            user.Name = googleUserInfo.Name;
            user.ImageUrl = googleUserInfo.ImageUrl;
            user.UpdatedAt = DateTime.UtcNow;
            
            // Check if user should be an admin but isn't
            if (AdminEmails.Contains(googleUserInfo.Email) && user.RoleId != 2)
            {
                var adminRole = await _roleRepository.GetByNameAsync("Admin");
                if (adminRole != null)
                {
                    user.RoleId = adminRole.Id;
                }
            }
            
            _userRepository.Update(user);
        }

        await _context.SaveChangesAsync();

        user = await _userRepository.GetWithRoleAsync(user.Id);
        
        var roleName = user?.Role?.Name ?? "User";
        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, user!.Id.ToString()),
            new(ClaimTypes.Email, user.Email),
            new(ClaimTypes.Name, user.Name),
            new(ClaimTypes.Role, roleName)
        };

        var token = _jwtHelper.GenerateToken(claims);
        var userDto = MapToUserDto(user);

        return new LoginResponse
        {
            User = userDto,
            Token = token
        };
    }

    public async Task<UserDto?> GetUserByIdAsync(Guid userId)
    {
        var user = await _userRepository.GetWithRoleAsync(userId);
        return user != null ? MapToUserDto(user) : null;
    }

    public async Task<UserDto?> ValidateTokenAsync(string token)
    {
        var principal = _jwtHelper.ValidateToken(token);
        if (principal == null)
        {
            return null;
        }

        var userIdClaim = principal.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
        {
            return null;
        }

        return await GetUserByIdAsync(userId);
    }

    private async Task<GoogleUserInfo?> ValidateGoogleTokenAsync(string accessToken)
    {
        try
        {
            var client = _httpClientFactory.CreateClient();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);
            
            var response = await client.GetAsync("https://www.googleapis.com/oauth2/v3/userinfo");
            
            if (!response.IsSuccessStatusCode)
            {
                return null;
            }
            
            var json = await response.Content.ReadAsStringAsync();
            using var doc = JsonDocument.Parse(json);
            
            var root = doc.RootElement;
            
            return new GoogleUserInfo
            {
                Email = root.GetProperty("email").GetString() ?? "",
                Name = root.GetProperty("name").GetString() ?? "",
                GoogleId = root.GetProperty("sub").GetString() ?? "",
                ImageUrl = root.TryGetProperty("picture", out var picture) ? picture.GetString() : null
            };
        }
        catch (Exception ex)
        {
            // FIX: Do NOT create a ghost user on validation failure.
            // Log the error and return null so the caller properly rejects the login.
            Console.Error.WriteLine($"Google token validation error: {ex.Message}");
            return null;
        }
    }

    private static UserDto MapToUserDto(User user)
    {
        return new UserDto
        {
            Id = user.Id,
            Email = user.Email,
            Name = user.Name,
            ImageUrl = user.ImageUrl,
            Role = user.Role?.Name ?? "User",
            CreatedAt = user.CreatedAt
        };
    }

    private class GoogleUserInfo
    {
        public string Email { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string GoogleId { get; set; } = string.Empty;
        public string? ImageUrl { get; set; }
    }
}
