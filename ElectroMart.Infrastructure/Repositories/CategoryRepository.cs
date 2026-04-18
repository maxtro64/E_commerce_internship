using ElectroMart.Core.DTOs;
using ElectroMart.Core.Entities;
using ElectroMart.Core.Interfaces;
using ElectroMart.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace ElectroMart.Infrastructure.Repositories;

/// <summary>
/// Category repository implementation
/// </summary>
public class CategoryRepository : BaseRepository<Category>, ICategoryRepository
{
    public CategoryRepository(ElectroMartDbContext context) : base(context)
    {
    }

    public async Task<Category?> GetByIdWithProductsAsync(int id)
    {
        return await _dbSet
            .Include(c => c.Products)
            .FirstOrDefaultAsync(c => c.Id == id);
    }

    public async Task<IEnumerable<CategoryDto>> GetCategoriesWithProductCountAsync()
    {
        return await _dbSet
            .OrderBy(c => c.Name)
            .Select(c => new CategoryDto
            {
                Id = c.Id,
                Name = c.Name,
                Description = c.Description,
                ImageUrl = c.ImageUrl,
                ProductCount = c.Products.Count(p => p.IsActive),
                CreatedAt = c.CreatedAt
            })
            .ToListAsync();
    }

    public async Task<bool> ExistsByNameAsync(string name, int? excludeId = null)
    {
        var query = _dbSet.Where(c => c.Name == name);
        if (excludeId.HasValue)
        {
            query = query.Where(c => c.Id != excludeId.Value);
        }
        return await query.AnyAsync();
    }
}
