using ElectroMart.Core.DTOs;

namespace ElectroMart.Core.Interfaces;

/// <summary>
/// Authentication service interface
/// </summary>
public interface IAuthService
{
    Task<LoginResponse?> GoogleLoginAsync(LoginRequest request);
    Task<UserDto?> GetUserByIdAsync(Guid userId);
    Task<UserDto?> ValidateTokenAsync(string token);
}

/// <summary>
/// Product service interface
/// </summary>
public interface IProductService
{
    Task<ProductListDto> GetProductsAsync(ProductFilterRequest filter);
    Task<ProductDto?> GetProductByIdAsync(Guid id);
    Task<IEnumerable<ProductDto>> GetFeaturedProductsAsync(int count = 8);
    Task<IEnumerable<ProductDto>> GetProductsByCategoryAsync(int categoryId);
    Task<ProductDto> CreateProductAsync(CreateProductRequest request);
    Task<ProductDto?> UpdateProductAsync(Guid id, UpdateProductRequest request);
    Task<bool> DeleteProductAsync(Guid id);
}

/// <summary>
/// Category service interface
/// </summary>
public interface ICategoryService
{
    Task<IEnumerable<CategoryDto>> GetAllCategoriesAsync();
    Task<CategoryDto?> GetCategoryByIdAsync(int id);
    Task<IEnumerable<ProductDto>> GetProductsByCategoryAsync(int categoryId);
    Task<CategoryDto> CreateCategoryAsync(CreateCategoryRequest request);
    Task<CategoryDto?> UpdateCategoryAsync(int id, UpdateCategoryRequest request);
    Task<bool> DeleteCategoryAsync(int id);
}

/// <summary>
/// Cart service interface
/// </summary>
public interface ICartService
{
    Task<CartDto> GetCartAsync(Guid userId);
    Task<CartItemDto> AddToCartAsync(Guid userId, AddToCartRequest request);
    Task<CartItemDto?> UpdateCartItemAsync(Guid userId, int itemId, UpdateCartItemRequest request);
    Task<bool> RemoveFromCartAsync(Guid userId, int itemId);
    Task<bool> ClearCartAsync(Guid userId);
}

/// <summary>
/// Order service interface
/// </summary>
public interface IOrderService
{
    Task<IEnumerable<OrderDto>> GetUserOrdersAsync(Guid userId);
    Task<OrderDto?> GetOrderByIdAsync(Guid userId, Guid orderId);
    Task<OrderDto?> GetOrderByIdForAdminAsync(Guid orderId);
    Task<OrderDto> CreateOrderAsync(Guid userId, CreateOrderRequest request);
    Task<IEnumerable<OrderDto>> GetAllOrdersAsync();
    Task<OrderDto?> UpdateOrderStatusAsync(Guid orderId, UpdateOrderStatusRequest request);
}

/// <summary>
/// Admin service interface
/// </summary>
public interface IAdminService
{
    Task<DashboardStatsDto> GetDashboardStatsAsync();
    Task<IEnumerable<OrderDto>> GetRecentOrdersAsync(int count = 10);
    Task<IEnumerable<UserDto>> GetAllUsersAsync();
    Task<UserDto?> GetUserByIdAsync(Guid id);
    Task<UserDto?> UpdateUserRoleAsync(Guid id, UpdateUserRoleRequest request);
    Task<IEnumerable<OrderDto>> GetAllTransactionsAsync();
    Task<RevenueDataDto> GetRevenueAnalyticsAsync();
    Task<IEnumerable<SalesTrendDto>> GetSalesTrendsAsync(string period); // period can be "daily", "weekly", "monthly"
    Task<IEnumerable<TopProductDto>> GetTopSellingProductsAsync(int count = 10);
}

/// <summary>
/// Payment service interface
/// </summary>
public interface IPaymentService
{
    Task<CreatePaymentOrderResponse?> CreateRazorpayOrderAsync(decimal amount, string currency = "INR");
    Task<VerifyPaymentResponse> VerifyPaymentAsync(VerifyPaymentRequest request);
}
