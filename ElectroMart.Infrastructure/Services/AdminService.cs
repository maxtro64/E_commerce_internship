using ElectroMart.Core.DTOs;
using ElectroMart.Core.Entities;
using ElectroMart.Core.Interfaces;

namespace ElectroMart.Infrastructure.Services;

/// <summary>
/// Admin service implementation
/// </summary>
public class AdminService : IAdminService
{
    private readonly IOrderRepository _orderRepository;
    private readonly IUserRepository _userRepository;
    private readonly IProductRepository _productRepository;
    private readonly IRoleRepository _roleRepository;

    public AdminService(
        IOrderRepository orderRepository,
        IUserRepository userRepository,
        IProductRepository productRepository,
        IRoleRepository roleRepository)
    {
        _orderRepository = orderRepository;
        _userRepository = userRepository;
        _productRepository = productRepository;
        _roleRepository = roleRepository;
    }

    public async Task<DashboardStatsDto> GetDashboardStatsAsync()
    {
        // PHASE 2 & 9: Fetch data with explicit Includes and strict status filtering
        var ordersList = await _orderRepository.GetOrdersByStatusListAsync(new[] { "Paid", "Delivered" });
        var orders = ordersList.ToList();

        // PHASE 3 & 4: Handle empty data and calculate revenue safely
        decimal totalRevenue = orders.Any() ? orders.Sum(o => o.TotalAmount) : 0;
        int totalOrders = orders.Count;
        
        // PHASE 5: Prevent Division by Zero
        decimal averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

        var totalUsers = await _userRepository.GetTotalUserCountAsync();
        var totalProducts = await _productRepository.GetTotalProductCountAsync();
        var pendingOrders = await _orderRepository.GetPendingOrderCountAsync();

        return new DashboardStatsDto
        {
            TotalRevenue = totalRevenue,
            TotalOrders = totalOrders,
            TotalUsers = totalUsers,
            TotalProducts = totalProducts,
            PendingOrders = pendingOrders,
            AverageOrderValue = averageOrderValue
        };
    }

    public async Task<IEnumerable<OrderDto>> GetRecentOrdersAsync(int count = 10)
    {
        var orders = await _orderRepository.GetRecentOrdersAsync(count);
        return orders.Select(order => new OrderDto
        {
            Id = order.Id,
            UserId = order.UserId,
            UserName = order.User?.Name ?? string.Empty,
            UserEmail = order.User?.Email ?? string.Empty,
            Status = order.Status,
            TotalAmount = order.TotalAmount,
            ShippingAddress = order.ShippingAddress,
            ShippingCity = order.ShippingCity,
            ShippingPostalCode = order.ShippingPostalCode,
            ShippingCountry = order.ShippingCountry,
            PaymentMethod = order.PaymentMethod,
            PaymentStatus = order.PaymentStatus,
            Notes = order.Notes,
            CreatedAt = order.CreatedAt,
            Items = order.OrderItems?.Select(oi => new OrderItemDto
            {
                Id = oi.Id,
                ProductId = oi.ProductId,
                ProductName = oi.Product?.Name ?? string.Empty,
                ProductImageUrl = oi.Product?.ImageUrl,
                Quantity = oi.Quantity,
                UnitPrice = oi.UnitPrice,
                TotalPrice = oi.TotalPrice
            }).ToList() ?? new List<OrderItemDto>()
        });
    }

    public async Task<IEnumerable<UserDto>> GetAllUsersAsync()
    {
        var users = await _userRepository.GetUsersWithRolesAsync();
        return users.Select(user => new UserDto
        {
            Id = user.Id,
            Email = user.Email,
            Name = user.Name,
            ImageUrl = user.ImageUrl,
            Role = user.Role?.Name ?? "User",
            CreatedAt = user.CreatedAt
        });
    }

    public async Task<UserDto?> GetUserByIdAsync(Guid id)
    {
        var user = await _userRepository.GetWithRoleAsync(id);
        if (user == null)
        {
            return null;
        }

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

    public async Task<UserDto?> UpdateUserRoleAsync(Guid id, UpdateUserRoleRequest request)
    {
        var user = await _userRepository.GetByIdAsync(id);
        if (user == null)
        {
            return null;
        }

        var role = await _roleRepository.GetByIdAsync(request.RoleId);
        if (role == null)
        {
            return null;
        }

        user.RoleId = request.RoleId;
        user.UpdatedAt = DateTime.UtcNow;
        _userRepository.Update(user);

        var updated = await _userRepository.GetWithRoleAsync(id);
        if (updated == null)
        {
            return null;
        }

        return new UserDto
        {
            Id = updated.Id,
            Email = updated.Email,
            Name = updated.Name,
            ImageUrl = updated.ImageUrl,
            Role = updated.Role?.Name ?? "User",
            CreatedAt = updated.CreatedAt
        };
    }

    public async Task<IEnumerable<OrderDto>> GetAllTransactionsAsync()
    {
        var orders = await _orderRepository.GetAllOrdersWithUsersAsync();
        return orders.Select(MapToOrderDto);
    }

    public async Task<RevenueDataDto> GetRevenueAnalyticsAsync()
    {
        var dailyRevenue = await _orderRepository.GetRevenueByDayAsync(30);
        var monthlyRevenue = await _orderRepository.GetRevenueByMonthAsync(12);

        return new RevenueDataDto
        {
            DailyRevenue = dailyRevenue.ToList(),
            MonthlyRevenue = monthlyRevenue.ToList()
        };
    }

    public async Task<IEnumerable<SalesTrendDto>> GetSalesTrendsAsync(string period)
    {
        if (period.ToLower() == "daily")
        {
            var daily = await _orderRepository.GetRevenueByDayAsync(7);
            return daily.Select(d => new SalesTrendDto
            {
                Period = d.Date.ToString("ddd, MMM dd"),
                Sales = d.Revenue,
                Count = d.OrderCount
            }).Reverse().ToList();
        }
        else if (period.ToLower() == "monthly")
        {
            var monthly = await _orderRepository.GetRevenueByMonthAsync(6);
            return monthly.Select(m => new SalesTrendDto
            {
                Period = $"{System.Globalization.DateTimeFormatInfo.CurrentInfo.GetMonthName(m.Month)} {m.Year}",
                Sales = m.Revenue,
                Count = m.OrderCount
            }).Reverse().ToList();
        }

        return new List<SalesTrendDto>();
    }

    public async Task<IEnumerable<TopProductDto>> GetTopSellingProductsAsync(int count = 10)
    {
        return await _orderRepository.GetTopSellingProductsReportAsync(count);
    }

    private static OrderDto MapToOrderDto(Order order)
    {
        return new OrderDto
        {
            Id = order.Id,
            UserId = order.UserId,
            UserName = order.User?.Name ?? string.Empty,
            UserEmail = order.User?.Email ?? string.Empty,
            Status = order.Status,
            TotalAmount = order.TotalAmount,
            ShippingAddress = order.ShippingAddress,
            ShippingCity = order.ShippingCity,
            ShippingPostalCode = order.ShippingPostalCode,
            ShippingCountry = order.ShippingCountry,
            PaymentMethod = order.PaymentMethod,
            PaymentStatus = order.PaymentStatus,
            Notes = order.Notes,
            CreatedAt = order.CreatedAt,
            Items = order.OrderItems?.Select(oi => new OrderItemDto
            {
                Id = oi.Id,
                ProductId = oi.ProductId,
                ProductName = oi.Product?.Name ?? string.Empty,
                ProductImageUrl = oi.Product?.ImageUrl,
                Quantity = oi.Quantity,
                UnitPrice = oi.UnitPrice,
                TotalPrice = oi.TotalPrice
            }).ToList() ?? new List<OrderItemDto>()
        };
    }
}
