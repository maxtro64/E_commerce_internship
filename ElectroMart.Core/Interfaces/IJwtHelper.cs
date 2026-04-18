using System.Security.Claims;

namespace ElectroMart.Core.Interfaces;

/// <summary>
/// JWT helper interface for token generation and validation
/// </summary>
public interface IJwtHelper
{
    /// <summary>
    /// Generate a JWT token with the given claims
    /// </summary>
    string GenerateToken(IEnumerable<Claim> claims);

    /// <summary>
    /// Validate a JWT token and return the claims principal
    /// </summary>
    ClaimsPrincipal? ValidateToken(string token);
}
