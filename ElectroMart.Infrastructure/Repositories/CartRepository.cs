using ElectroMart.Core.Entities;
using ElectroMart.Core.Interfaces;
using ElectroMart.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace ElectroMart.Infrastructure.Repositories;

/// <summary>
/// Cart repository implementation
/// </summary>
public class CartRepository : BaseRepository<CartItem>, ICartRepository
{
    public CartRepository(ElectroMartDbContext context) : base(context)
    {
    }

    public async Task<CartItem?> GetCartItemWithProductAsync(int id)
    {
        return await _dbSet
            .Include(ci => ci.Product)
            .FirstOrDefaultAsync(ci => ci.Id == id);
    }

    public async Task<IEnumerable<CartItem>> GetCartItemsWithProductsAsync(Guid userId)
    {
        return await _dbSet
            .Include(ci => ci.Product)
            .Where(ci => ci.UserId == userId)
            .OrderByDescending(ci => ci.CreatedAt)
            .ToListAsync();
    }

    public async Task<CartItem?> GetCartItemByUserAndProductAsync(Guid userId, Guid productId)
    {
        return await _dbSet
            .Include(ci => ci.Product)
            .FirstOrDefaultAsync(ci => ci.UserId == userId && ci.ProductId == productId);
    }

    public async Task<int> GetCartItemCountAsync(Guid userId)
    {
        return await _dbSet
            .Where(ci => ci.UserId == userId)
            .SumAsync(ci => ci.Quantity);
    }

    public async Task ClearCartAsync(Guid userId)
    {
        var cartItems = await _dbSet
            .Where(ci => ci.UserId == userId)
            .ToListAsync();
        _dbSet.RemoveRange(cartItems);
    }
}
