using System.Linq.Expressions;
using ElectroMart.Core.DTOs;
using ElectroMart.Core.Entities;

namespace ElectroMart.Core.Interfaces;

/// <summary>
/// Base repository interface with common CRUD operations
/// </summary>
public interface IBaseRepository<T> where T : class
{
    Task<T?> GetByIdAsync(Guid id);
    Task<T?> GetByIdAsync(int id);
    Task<IEnumerable<T>> GetAllAsync();
    Task<IEnumerable<T>> FindAsync(Expression<Func<T, bool>> predicate);
    Task<T?> FirstOrDefaultAsync(Expression<Func<T, bool>> predicate);
    Task<int> CountAsync(Expression<Func<T, bool>>? predicate = null);
    Task<bool> ExistsAsync(Expression<Func<T, bool>> predicate);
    Task AddAsync(T entity);
    Task AddRangeAsync(IEnumerable<T> entities);
    void Update(T entity);
    void Delete(T entity);
    void DeleteRange(IEnumerable<T> entities);
}

/// <summary>
/// User repository interface
/// </summary>
public interface IUserRepository : IBaseRepository<User>
{
    Task<User?> GetByEmailAsync(string email);
    Task<User?> GetByGoogleIdAsync(string googleId);
    Task<User?> GetWithRoleAsync(Guid id);
    Task<IEnumerable<User>> GetUsersWithRolesAsync();
    Task<int> GetTotalUserCountAsync();
}

/// <summary>
/// Role repository interface
/// </summary>
public interface IRoleRepository : IBaseRepository<Role>
{
    Task<Role?> GetByNameAsync(string name);
}

/// <summary>
/// Product repository interface
/// </summary>
public interface IProductRepository : IBaseRepository<Product>
{
    Task<Product?> GetByIdWithCategoryAsync(Guid id);
    Task<IEnumerable<Product>> GetProductsWithCategoryAsync();
    Task<IEnumerable<Product>> GetActiveProductsAsync();
    Task<IEnumerable<Product>> GetFeaturedProductsAsync(int count = 8);
    Task<IEnumerable<Product>> GetProductsByCategoryAsync(int categoryId);
    Task<IEnumerable<Product>> GetFilteredProductsAsync(
        string? search = null,
        int? categoryId = null,
        decimal? minPrice = null,
        decimal? maxPrice = null,
        decimal? minRating = null,
        string? sortBy = null,
        string? sortOrder = null,
        int pageNumber = 1,
        int pageSize = 12);
    Task<int> GetFilteredProductsCountAsync(
        string? search = null,
        int? categoryId = null,
        decimal? minPrice = null,
        decimal? maxPrice = null,
        decimal? minRating = null);
    Task<int> GetTotalProductCountAsync();
}

/// <summary>
/// Category repository interface
/// </summary>
public interface ICategoryRepository : IBaseRepository<Category>
{
    Task<Category?> GetByIdWithProductsAsync(int id);
    Task<IEnumerable<CategoryDto>> GetCategoriesWithProductCountAsync();
    Task<bool> ExistsByNameAsync(string name, int? excludeId = null);
}

/// <summary>
/// Cart item repository interface
/// </summary>
public interface ICartRepository : IBaseRepository<CartItem>
{
    Task<CartItem?> GetCartItemWithProductAsync(int id);
    Task<IEnumerable<CartItem>> GetCartItemsWithProductsAsync(Guid userId);
    Task<CartItem?> GetCartItemByUserAndProductAsync(Guid userId, Guid productId);
    Task<int> GetCartItemCountAsync(Guid userId);
    Task ClearCartAsync(Guid userId);
}

/// <summary>
/// Order repository interface
/// </summary>
public interface IOrderRepository : IBaseRepository<Order>
{
    Task<Order?> GetByIdWithItemsAsync(Guid id);
    Task<Order?> GetByIdWithUserAsync(Guid id);
    Task<IEnumerable<Order>> GetOrdersByUserAsync(Guid userId);
    Task<IEnumerable<Order>> GetAllOrdersWithUsersAsync();
    Task<IEnumerable<Order>> GetRecentOrdersAsync(int count = 10);
    Task<int> GetTotalOrderCountAsync();
    Task<int> GetPendingOrderCountAsync();
    Task<decimal> GetTotalRevenueAsync();
    Task<decimal> GetAverageOrderValueAsync();
    Task<IEnumerable<Order>> GetOrdersByDateRangeAsync(DateTime startDate, DateTime endDate);
    Task<IEnumerable<RevenueByDayDto>> GetRevenueByDayAsync(int days);
    Task<IEnumerable<RevenueByMonthDto>> GetRevenueByMonthAsync(int months);
    Task<IEnumerable<TopProductDto>> GetTopSellingProductsReportAsync(int count);
    Task<IEnumerable<Order>> GetOrdersByStatusListAsync(string[] statuses);
}

/// <summary>
/// Order item repository interface
/// </summary>
public interface IOrderItemRepository : IBaseRepository<OrderItem>
{
    Task<IEnumerable<OrderItem>> GetOrderItemsWithProductAsync(Guid orderId);
}
