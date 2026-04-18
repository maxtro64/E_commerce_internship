using ElectroMart.Core.DTOs;
using ElectroMart.Core.Entities;
using ElectroMart.Core.Interfaces;
using ElectroMart.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace ElectroMart.Infrastructure.Repositories;

/// <summary>
/// Order repository implementation
/// </summary>
public class OrderRepository : BaseRepository<Order>, IOrderRepository
{
    public OrderRepository(ElectroMartDbContext context) : base(context)
    {
    }

    public async Task<Order?> GetByIdWithItemsAsync(Guid id)
    {
        return await _dbSet
            .Include(o => o.User)
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
            .FirstOrDefaultAsync(o => o.Id == id);
    }

    public async Task<Order?> GetByIdWithUserAsync(Guid id)
    {
        return await _dbSet
            .Include(o => o.User)
            .FirstOrDefaultAsync(o => o.Id == id);
    }

    public async Task<IEnumerable<Order>> GetOrdersByUserAsync(Guid userId)
    {
        return await _dbSet
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
            .Where(o => o.UserId == userId)
            .OrderByDescending(o => o.CreatedAt)
            .ToListAsync();
    }

    public async Task<IEnumerable<Order>> GetAllOrdersWithUsersAsync()
    {
        return await _dbSet
            .Include(o => o.User)
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
            .OrderByDescending(o => o.CreatedAt)
            .ToListAsync();
    }

    public async Task<IEnumerable<Order>> GetRecentOrdersAsync(int count = 10)
    {
        return await _dbSet
            .Include(o => o.User)
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
            .OrderByDescending(o => o.CreatedAt)
            .Take(count)
            .ToListAsync();
    }

    public async Task<int> GetTotalOrderCountAsync()
    {
        return await _dbSet.CountAsync();
    }

    public async Task<int> GetPendingOrderCountAsync()
    {
        return await _dbSet.CountAsync(o => o.Status == "Pending");
    }

    public async Task<decimal> GetTotalRevenueAsync()
    {
        // PHASE 1: Strictly use Paid or Delivered status
        return await _dbSet
            .Where(o => o.Status == "Paid" || o.Status == "Delivered")
            .SumAsync(o => o.TotalAmount);
    }

    public async Task<decimal> GetAverageOrderValueAsync()
    {
        return await _dbSet.AnyAsync() ? await _dbSet.AverageAsync(o => o.TotalAmount) : 0;
    }

    public async Task<IEnumerable<Order>> GetOrdersByDateRangeAsync(DateTime startDate, DateTime endDate)
    {
        return await _dbSet
            .Include(o => o.User)
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
            .Where(o => o.CreatedAt >= startDate && o.CreatedAt <= endDate)
            .OrderByDescending(o => o.CreatedAt)
            .ToListAsync();
    }

    public async Task<IEnumerable<RevenueByDayDto>> GetRevenueByDayAsync(int days)
    {
        var startDate = DateTime.UtcNow.Date.AddDays(-days);
        
        var orders = await _dbSet
            .Where(o => (o.Status == "Paid" || o.Status == "Delivered") && o.CreatedAt >= startDate)
            .ToListAsync();

        return orders
            .GroupBy(o => o.CreatedAt.Date)
            .Select(g => new RevenueByDayDto
            {
                Date = g.Key,
                Revenue = g.Sum(o => o.TotalAmount),
                OrderCount = g.Count()
            })
            .OrderBy(d => d.Date)
            .ToList();
    }

    public async Task<IEnumerable<RevenueByMonthDto>> GetRevenueByMonthAsync(int months)
    {
        var startDate = DateTime.UtcNow.Date.AddMonths(-months);
        
        var orders = await _dbSet
            .Where(o => (o.Status == "Paid" || o.Status == "Delivered") && o.CreatedAt >= startDate)
            .ToListAsync();

        return orders
            .GroupBy(o => new { o.CreatedAt.Year, o.CreatedAt.Month })
            .Select(g => new RevenueByMonthDto
            {
                Year = g.Key.Year,
                Month = g.Key.Month,
                Revenue = g.Sum(o => o.TotalAmount),
                OrderCount = g.Count()
            })
            .OrderBy(m => m.Year).ThenBy(m => m.Month)
            .ToList();
    }

    public async Task<IEnumerable<TopProductDto>> GetTopSellingProductsReportAsync(int count)
    {
        var orderItems = await _context.Set<OrderItem>()
            .Include(oi => oi.Product)
            // Ideally only Paid/Delivered orders, but keeping original structure then filtering
            .Where(oi => oi.Order != null && (oi.Order.Status == "Paid" || oi.Order.Status == "Delivered"))
            .ToListAsync();

        return orderItems
            .GroupBy(oi => new { oi.ProductId, Name = oi.Product?.Name ?? "Unknown" })
            .Select(g => new TopProductDto
            {
                ProductId = g.Key.ProductId,
                Name = g.Key.Name,
                UnitsSold = g.Sum(oi => oi.Quantity),
                TotalRevenue = g.Sum(oi => oi.TotalPrice)
            })
            .OrderByDescending(p => p.UnitsSold)
            .Take(count)
            .ToList();
    }

    public async Task<IEnumerable<Order>> GetOrdersByStatusListAsync(string[] statuses)
    {
        // PHASE 2 & 6: Ensure navigation properties are properly loaded
        return await _dbSet
            .Include(o => o.OrderItems)
            .ThenInclude(oi => oi.Product)
            .Where(o => statuses.Contains(o.Status))
            .ToListAsync();
    }
}
