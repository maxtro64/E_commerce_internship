using ElectroMart.Core.DTOs;
using ElectroMart.Core.Entities;
using ElectroMart.Core.Interfaces;
using ElectroMart.Infrastructure.Data;

namespace ElectroMart.Infrastructure.Services;

/// <summary>
/// Cart service implementation
/// </summary>
public class CartService : ICartService
{
    private readonly ICartRepository _cartRepository;
    private readonly IProductRepository _productRepository;
    private readonly ElectroMartDbContext _context;

    public CartService(
        ICartRepository cartRepository,
        IProductRepository productRepository,
        ElectroMartDbContext context)
    {
        _cartRepository = cartRepository;
        _productRepository = productRepository;
        _context = context;
    }

    public async Task<CartDto> GetCartAsync(Guid userId)
    {
        var cartItems = await _cartRepository.GetCartItemsWithProductsAsync(userId);
        var items = cartItems.Select(MapToCartItemDto).ToList();
        
        return new CartDto
        {
            Items = items,
            TotalAmount = items.Sum(i => i.TotalPrice),
            TotalItems = items.Sum(i => i.Quantity)
        };
    }

    public async Task<CartItemDto> AddToCartAsync(Guid userId, AddToCartRequest request)
    {
        // Verify product exists before adding to prevent FK constraint 500 errors
        var product = await _productRepository.GetByIdAsync(request.ProductId);
        if (product == null)
        {
            throw new ArgumentException("Product not found");
        }

        // Check if item already exists in cart
        var existingItem = await _cartRepository.GetCartItemByUserAndProductAsync(userId, request.ProductId);
        
        if (existingItem != null)
        {
            // Update quantity
            existingItem.Quantity += request.Quantity;
            existingItem.UpdatedAt = DateTime.UtcNow;
            _cartRepository.Update(existingItem);
        }
        else
        {
            // Create new cart item
            existingItem = new CartItem
            {
                UserId = userId,
                ProductId = request.ProductId,
                Quantity = request.Quantity,
                CreatedAt = DateTime.UtcNow
            };
            await _cartRepository.AddAsync(existingItem);
        }

        await _context.SaveChangesAsync();

        // Reload with product info
        var cartItem = await _cartRepository.GetCartItemWithProductAsync(existingItem.Id);
        
        if (cartItem == null)
        {
            // Safety fallback: if for some reason the reload fails, we search by User and Product again
            cartItem = await _cartRepository.GetCartItemByUserAndProductAsync(userId, request.ProductId);
        }

        if (cartItem == null)
        {
            throw new Exception("Failed to retrieve cart item after saving. Product may not exist or database sync issue.");
        }

        return MapToCartItemDto(cartItem);
    }

    public async Task<CartItemDto?> UpdateCartItemAsync(Guid userId, int itemId, UpdateCartItemRequest request)
    {
        var cartItem = await _cartRepository.GetCartItemWithProductAsync(itemId);
        
        if (cartItem == null || cartItem.UserId != userId)
        {
            return null;
        }

        if (request.Quantity <= 0)
        {
            _cartRepository.Delete(cartItem);
            await _context.SaveChangesAsync();
            return null;
        }

        cartItem.Quantity = request.Quantity;
        cartItem.UpdatedAt = DateTime.UtcNow;
        _cartRepository.Update(cartItem);
        await _context.SaveChangesAsync();

        var updated = await _cartRepository.GetCartItemWithProductAsync(itemId);
        return MapToCartItemDto(updated!);
    }

    public async Task<bool> RemoveFromCartAsync(Guid userId, int itemId)
    {
        var cartItem = await _cartRepository.GetCartItemWithProductAsync(itemId);
        
        if (cartItem == null || cartItem.UserId != userId)
        {
            return false;
        }

        _cartRepository.Delete(cartItem);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> ClearCartAsync(Guid userId)
    {
        await _cartRepository.ClearCartAsync(userId);
        await _context.SaveChangesAsync();
        return true;
    }

    private static CartItemDto MapToCartItemDto(CartItem cartItem)
    {
        return new CartItemDto
        {
            Id = cartItem.Id,
            UserId = cartItem.UserId,
            ProductId = cartItem.ProductId,
            ProductName = cartItem.Product?.Name ?? string.Empty,
            ProductImageUrl = cartItem.Product?.ImageUrl,
            ProductPrice = cartItem.Product?.Price ?? 0,
            Quantity = cartItem.Quantity,
            TotalPrice = (cartItem.Product?.Price ?? 0) * cartItem.Quantity
        };
    }
}
