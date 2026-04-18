using ElectroMart.Core.DTOs;
using ElectroMart.Core.Entities;
using ElectroMart.Core.Interfaces;
using ElectroMart.Infrastructure.Data;

namespace ElectroMart.Infrastructure.Services;

/// <summary>
/// Order service implementation
/// </summary>
public class OrderService : IOrderService
{
    private readonly IOrderRepository _orderRepository;
    private readonly IOrderItemRepository _orderItemRepository;
    private readonly ICartRepository _cartRepository;
    private readonly IProductRepository _productRepository;
    private readonly IUserRepository _userRepository;
    private readonly IPaymentService _paymentService;
    private readonly ElectroMartDbContext _context;

    public OrderService(
        IOrderRepository orderRepository,
        IOrderItemRepository orderItemRepository,
        ICartRepository cartRepository,
        IProductRepository productRepository,
        IUserRepository userRepository,
        IPaymentService paymentService,
        ElectroMartDbContext context)
    {
        _orderRepository = orderRepository;
        _orderItemRepository = orderItemRepository;
        _cartRepository = cartRepository;
        _productRepository = productRepository;
        _userRepository = userRepository;
        _paymentService = paymentService;
        _context = context;
    }

    public async Task<IEnumerable<OrderDto>> GetUserOrdersAsync(Guid userId)
    {
        var orders = await _orderRepository.GetOrdersByUserAsync(userId);
        return orders.Select(MapToOrderDto);
    }

    public async Task<OrderDto?> GetOrderByIdAsync(Guid userId, Guid orderId)
    {
        var order = await _orderRepository.GetByIdWithItemsAsync(orderId);
        
        if (order == null || order.UserId != userId)
        {
            return null;
        }

        return MapToOrderDto(order);
    }

    public async Task<OrderDto?> GetOrderByIdForAdminAsync(Guid orderId)
    {
        var order = await _orderRepository.GetByIdWithItemsAsync(orderId);
        
        if (order == null)
        {
            return null;
        }

        return MapToOrderDto(order);
    }

    public async Task<OrderDto> CreateOrderAsync(Guid userId, CreateOrderRequest request)
    {
        // Get user's cart
        var cartItems = await _cartRepository.GetCartItemsWithProductsAsync(userId);
        var cartItemList = cartItems.ToList();

        if (!cartItemList.Any())
        {
            throw new InvalidOperationException("Cannot create order with empty cart");
        }

        // Calculate total
        decimal totalAmount = 0;
        foreach (var item in cartItemList)
        {
            if (item.Product != null)
            {
                totalAmount += item.Product.Price * item.Quantity;
            }
        }

        // Create order
        var order = new Order
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Status = "Pending",
            TotalAmount = totalAmount,
            ShippingAddress = request.ShippingAddress,
            ShippingCity = request.ShippingCity,
            ShippingPostalCode = request.ShippingPostalCode,
            ShippingCountry = request.ShippingCountry,
            PaymentMethod = request.PaymentMethod ?? "COD",
            PaymentStatus = "Pending",
            Notes = request.Notes,
            CreatedAt = DateTime.UtcNow
        };

        // Handle Razorpay Order Creation if applicable
        if (order.PaymentMethod?.ToLower() == "razorpay")
        {
            var razorpayResult = await _paymentService.CreateRazorpayOrderAsync(totalAmount);
            if (razorpayResult != null)
            {
                order.RazorpayOrderId = razorpayResult.OrderId;
            }
        }

        await _orderRepository.AddAsync(order);

        // Create order items
        foreach (var cartItem in cartItemList)
        {
            if (cartItem.Product != null)
            {
                var orderItem = new OrderItem
                {
                    OrderId = order.Id,
                    ProductId = cartItem.ProductId,
                    Quantity = cartItem.Quantity,
                    UnitPrice = cartItem.Product.Price,
                    TotalPrice = cartItem.Product.Price * cartItem.Quantity
                };
                await _orderItemRepository.AddAsync(orderItem);

                // Update product stock
                cartItem.Product.StockQuantity -= cartItem.Quantity;
                _productRepository.Update(cartItem.Product);
            }
        }

        // Clear cart ONLY for COD (Non-Razorpay)
        // For Razorpay, we clear it in the frontend after successful verification
        if (order.PaymentMethod?.ToLower() != "razorpay")
        {
            await _cartRepository.ClearCartAsync(userId);
        }

        await _context.SaveChangesAsync();

        // Return created order
        var createdOrder = await _orderRepository.GetByIdWithItemsAsync(order.Id);
        return MapToOrderDto(createdOrder!);
    }

    public async Task<IEnumerable<OrderDto>> GetAllOrdersAsync()
    {
        var orders = await _orderRepository.GetAllOrdersWithUsersAsync();
        return orders.Select(MapToOrderDto);
    }

    public async Task<OrderDto?> UpdateOrderStatusAsync(Guid orderId, UpdateOrderStatusRequest request)
    {
        var order = await _orderRepository.GetByIdAsync(orderId);
        if (order == null)
        {
            return null;
        }

        order.Status = request.Status;
        if (request.PaymentStatus != null)
        {
            order.PaymentStatus = request.PaymentStatus;
        }
        order.UpdatedAt = DateTime.UtcNow;

        _orderRepository.Update(order);
        await _context.SaveChangesAsync();

        var updated = await _orderRepository.GetByIdWithItemsAsync(orderId);
        return updated != null ? MapToOrderDto(updated) : null;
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
            RazorpayOrderId = order.RazorpayOrderId,
            RazorpayPaymentId = order.RazorpayPaymentId,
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
