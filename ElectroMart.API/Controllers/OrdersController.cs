using System.Security.Claims;
using ElectroMart.API.Helpers;
using ElectroMart.Core.DTOs;
using ElectroMart.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ElectroMart.API.Controllers;

/// <summary>
/// Orders controller
/// </summary>
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class OrdersController : ControllerBase
{
    private readonly IOrderService _orderService;

    public OrdersController(IOrderService orderService)
    {
        _orderService = orderService;
    }

    private Guid GetUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return Guid.Parse(userIdClaim!);
    }

    /// <summary>
    /// Get user's orders
    /// </summary>
    [HttpGet]
    public async Task<IActionResult> GetOrders()
    {
        var userId = GetUserId();
        var orders = await _orderService.GetUserOrdersAsync(userId);
        return Ok(ApiResponse.SuccessResponse(orders, "Orders retrieved successfully"));
    }

    /// <summary>
    /// Get order by ID
    /// </summary>
    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetOrder(Guid id)
    {
        OrderDto? order;

        if (User.IsInRole("Admin"))
        {
            order = await _orderService.GetOrderByIdForAdminAsync(id);
        }
        else
        {
            var userId = GetUserId();
            order = await _orderService.GetOrderByIdAsync(userId, id);
        }

        if (order == null)
        {
            return NotFound(ApiResponse.ErrorResponse("Order not found"));
        }

        return Ok(ApiResponse.SuccessResponse(order, "Order retrieved successfully"));
    }

    /// <summary>
    /// Create order from cart
    /// </summary>
    [HttpPost]
    public async Task<IActionResult> CreateOrder([FromBody] CreateOrderRequest request)
    {
        var userId = GetUserId();
        var order = await _orderService.CreateOrderAsync(userId, request);
        return CreatedAtAction(nameof(GetOrder), new { id = order.Id }, ApiResponse.SuccessResponse(order, "Order created successfully"));
    }

    /// <summary>
    /// Get all orders (Admin only)
    /// </summary>
    [HttpGet("all")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAllOrders()
    {
        var orders = await _orderService.GetAllOrdersAsync();
        return Ok(ApiResponse.SuccessResponse(orders, "Orders retrieved successfully"));
    }

    /// <summary>
    /// Update order status (Admin only)
    /// </summary>
    [HttpPut("{id:guid}/status")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateOrderStatus(Guid id, [FromBody] UpdateOrderStatusRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Status))
        {
            return BadRequest(ApiResponse.ErrorResponse("Status is required"));
        }

        var order = await _orderService.UpdateOrderStatusAsync(id, request);

        if (order == null)
        {
            return NotFound(ApiResponse.ErrorResponse("Order not found"));
        }

        return Ok(ApiResponse.SuccessResponse(order, "Order status updated successfully"));
    }
}
