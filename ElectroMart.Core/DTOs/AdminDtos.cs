namespace ElectroMart.Core.DTOs;

public class DashboardStatsDto
{
    public decimal TotalRevenue { get; set; }
    public int TotalOrders { get; set; }
    public int TotalUsers { get; set; }
    public int TotalProducts { get; set; }
    public int PendingOrders { get; set; }
    public decimal AverageOrderValue { get; set; }
}

public class RevenueDataDto
{
    public List<RevenueByDayDto> DailyRevenue { get; set; } = new();
    public List<RevenueByMonthDto> MonthlyRevenue { get; set; } = new();
}

public class RevenueByDayDto
{
    public DateTime Date { get; set; }
    public decimal Revenue { get; set; }
    public int OrderCount { get; set; }
}

public class RevenueByMonthDto
{
    public int Year { get; set; }
    public int Month { get; set; }
    public decimal Revenue { get; set; }
    public int OrderCount { get; set; }
}

public class UserListDto
{
    public List<UserDto> Users { get; set; } = new();
    public int TotalCount { get; set; }
}

public class UpdateUserRoleRequest
{
    public int RoleId { get; set; }
}

public class SalesTrendDto
{
    public string Period { get; set; } = string.Empty; // e.g., "Monday", "Jan 2024"
    public decimal Sales { get; set; }
    public int Count { get; set; }
}

public class TopProductDto
{
    public Guid ProductId { get; set; }
    public string Name { get; set; } = string.Empty;
    public int UnitsSold { get; set; }
    public decimal TotalRevenue { get; set; }
}
