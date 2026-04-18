using System.Security.Claims;
using ElectroMart.API.Helpers;
using ElectroMart.Core.DTOs;
using ElectroMart.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ElectroMart.API.Controllers;

/// <summary>
/// Cart controller
/// </summary>
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CartController : ControllerBase
{
    private readonly ICartService _cartService;

    public CartController(ICartService cartService)
    {
        _cartService = cartService;
    }

    private Guid GetUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return Guid.Parse(userIdClaim!);
    }

    /// <summary>
    /// Get user's cart
    /// </summary>
    [HttpGet]
    public async Task<IActionResult> GetCart()
    {
        var userId = GetUserId();
        var cart = await _cartService.GetCartAsync(userId);
        return Ok(ApiResponse.SuccessResponse(cart, "Cart retrieved successfully"));
    }

    /// <summary>
    /// Add item to cart
    /// </summary>
    [HttpPost("add")]
    public async Task<IActionResult> AddToCart([FromBody] AddToCartRequest request)
    {
        if (request.ProductId == Guid.Empty)
        {
            return BadRequest(ApiResponse.ErrorResponse("Product ID is required"));
        }

        if (request.Quantity <= 0)
        {
            return BadRequest(ApiResponse.ErrorResponse("Quantity must be greater than 0"));
        }

        var userId = GetUserId();
        try 
        {
            var item = await _cartService.AddToCartAsync(userId, request);
            return Ok(ApiResponse.SuccessResponse(item, "Item added to cart successfully"));
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ApiResponse.ErrorResponse(ex.Message));
        }
        catch (Microsoft.EntityFrameworkCore.DbUpdateException)
        {
            // Handles FK constraint failures from stale product IDs in localStorage
            return BadRequest(ApiResponse.ErrorResponse("Product no longer exists. Please refresh your cart."));
        }
    }

    /// <summary>
    /// Update cart item quantity
    /// </summary>
    [HttpPut("{itemId:int}")]
    public async Task<IActionResult> UpdateCartItem(int itemId, [FromBody] UpdateCartItemRequest request)
    {
        if (request.Quantity <= 0)
        {
            return BadRequest(ApiResponse.ErrorResponse("Quantity must be greater than 0"));
        }

        var userId = GetUserId();
        var item = await _cartService.UpdateCartItemAsync(userId, itemId, request);

        if (item == null)
        {
            return NotFound(ApiResponse.ErrorResponse("Cart item not found or removed"));
        }

        return Ok(ApiResponse.SuccessResponse(item, "Cart item updated successfully"));
    }

    /// <summary>
    /// Remove item from cart
    /// </summary>
    [HttpDelete("{itemId:int}")]
    public async Task<IActionResult> RemoveFromCart(int itemId)
    {
        var userId = GetUserId();
        var result = await _cartService.RemoveFromCartAsync(userId, itemId);

        if (!result)
        {
            return NotFound(ApiResponse.ErrorResponse("Cart item not found"));
        }

        return Ok(ApiResponse.SuccessResponse("Item removed from cart successfully"));
    }

    /// <summary>
    /// Clear cart
    /// </summary>
    [HttpDelete]
    public async Task<IActionResult> ClearCart()
    {
        var userId = GetUserId();
        await _cartService.ClearCartAsync(userId);
        return Ok(ApiResponse.SuccessResponse("Cart cleared successfully"));
    }
}
