using ElectroMart.API.Helpers;
using ElectroMart.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ElectroMart.API.Controllers;

/// <summary>
/// Admin controller
/// </summary>
[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class AdminController : ControllerBase
{
    private readonly IAdminService _adminService;

    public AdminController(IAdminService adminService)
    {
        _adminService = adminService;
    }

    /// <summary>
    /// Get dashboard statistics
    /// </summary>
    [HttpGet("stats")]
    public async Task<IActionResult> GetDashboardStats()
    {
        try 
        {
            Console.WriteLine("Analytics execution started (stats)");
            var stats = await _adminService.GetDashboardStatsAsync();
            Console.WriteLine($"Stats Retrieved: Revenue={stats.TotalRevenue}, Orders={stats.TotalOrders}");
            return Ok(ApiResponse.SuccessResponse(stats, "Dashboard statistics retrieved successfully"));
        }
        catch (Exception ex)
        {
            Console.WriteLine("ANALYTICS ERROR: " + ex.Message);
            Console.WriteLine(ex.StackTrace);
            return StatusCode(500, ApiResponse.ErrorResponse("Internal Server Error"));
        }
    }

    /// <summary>
    /// Get recent orders
    /// </summary>
    [HttpGet("recent-orders")]
    public async Task<IActionResult> GetRecentOrders([FromQuery] int count = 10)
    {
        var orders = await _adminService.GetRecentOrdersAsync(count);
        return Ok(ApiResponse.SuccessResponse(orders, "Recent orders retrieved successfully"));
    }

    /// <summary>
    /// Get all transactions (orders with user info)
    /// </summary>
    [HttpGet("transactions")]
    public async Task<IActionResult> GetAllTransactions()
    {
        var transactions = await _adminService.GetAllTransactionsAsync();
        return Ok(ApiResponse.SuccessResponse(transactions, "All transactions retrieved successfully"));
    }

    /// <summary>
    /// Get revenue analytics (daily/monthly)
    /// </summary>
    [HttpGet("analytics/revenue")]
    public async Task<IActionResult> GetRevenueAnalytics()
    {
        try
        {
            Console.WriteLine("Analytics execution started (revenue)");
            var analytics = await _adminService.GetRevenueAnalyticsAsync();
            Console.WriteLine($"Analytics Retrieved: DailyPoints={analytics.DailyRevenue.Count}");
            return Ok(ApiResponse.SuccessResponse(analytics, "Revenue analytics retrieved successfully"));
        }
        catch (Exception ex)
        {
            Console.WriteLine("ANALYTICS ERROR: " + ex.Message);
            Console.WriteLine(ex.StackTrace);
            return StatusCode(500, ApiResponse.ErrorResponse("Internal Server Error"));
        }
    }

    /// <summary>
    /// Get sales trends
    /// </summary>
    /// <param name="period">"daily", "weekly", or "monthly"</param>
    [HttpGet("analytics/sales-trends")]
    public async Task<IActionResult> GetSalesTrends([FromQuery] string period = "daily")
    {
        var trends = await _adminService.GetSalesTrendsAsync(period);
        return Ok(ApiResponse.SuccessResponse(trends, $"Sales trends ({period}) retrieved successfully"));
    }

    /// <summary>
    /// Get top selling products
    /// </summary>
    [HttpGet("analytics/top-products")]
    public async Task<IActionResult> GetTopSellingProducts([FromQuery] int count = 10)
    {
        var products = await _adminService.GetTopSellingProductsAsync(count);
        return Ok(ApiResponse.SuccessResponse(products, "Top selling products retrieved successfully"));
    }

    /// <summary>
    /// Get all users
    /// </summary>
    [HttpGet("users")]
    public async Task<IActionResult> GetAllUsers()
    {
        var users = await _adminService.GetAllUsersAsync();
        return Ok(ApiResponse.SuccessResponse(users, "All users retrieved successfully"));
    }
}
