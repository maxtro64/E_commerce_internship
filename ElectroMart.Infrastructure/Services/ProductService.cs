using ElectroMart.Core.DTOs;
using ElectroMart.Core.Entities;
using ElectroMart.Core.Interfaces;

namespace ElectroMart.Infrastructure.Services;

/// <summary>
/// Product service implementation
/// </summary>
public class ProductService : IProductService
{
    private readonly IProductRepository _productRepository;
    private readonly ICategoryRepository _categoryRepository;

    public ProductService(IProductRepository productRepository, ICategoryRepository categoryRepository)
    {
        _productRepository = productRepository;
        _categoryRepository = categoryRepository;
    }

    public async Task<ProductListDto> GetProductsAsync(ProductFilterRequest filter)
    {
        var products = await _productRepository.GetFilteredProductsAsync(
            filter.Search,
            filter.CategoryId,
            filter.MinPrice,
            filter.MaxPrice,
            filter.MinRating,
            filter.SortBy,
            filter.SortOrder,
            filter.PageNumber,
            filter.PageSize);

        var totalCount = await _productRepository.GetFilteredProductsCountAsync(
            filter.Search,
            filter.CategoryId,
            filter.MinPrice,
            filter.MaxPrice,
            filter.MinRating);

        return new ProductListDto
        {
            Products = products.Select(MapToProductDto).ToList(),
            TotalCount = totalCount,
            PageNumber = filter.PageNumber,
            PageSize = filter.PageSize
        };
    }

    public async Task<ProductDto?> GetProductByIdAsync(Guid id)
    {
        var product = await _productRepository.GetByIdWithCategoryAsync(id);
        return product != null ? MapToProductDto(product) : null;
    }

    public async Task<IEnumerable<ProductDto>> GetFeaturedProductsAsync(int count = 8)
    {
        var products = await _productRepository.GetFeaturedProductsAsync(count);
        return products.Select(MapToProductDto);
    }

    public async Task<IEnumerable<ProductDto>> GetProductsByCategoryAsync(int categoryId)
    {
        var products = await _productRepository.GetProductsByCategoryAsync(categoryId);
        return products.Select(MapToProductDto);
    }

    public async Task<ProductDto> CreateProductAsync(CreateProductRequest request)
    {
        var product = new Product
        {
            Id = Guid.NewGuid(),
            Name = request.Name,
            Description = request.Description,
            Price = request.Price,
            OriginalPrice = request.OriginalPrice,
            StockQuantity = request.StockQuantity,
            ImageUrl = request.ImageUrl,
            CategoryId = request.CategoryId,
            Rating = 0,
            ReviewCount = 0,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        await _productRepository.AddAsync(product);
        
        // Load category for response
        var created = await _productRepository.GetByIdWithCategoryAsync(product.Id);
        return MapToProductDto(created!);
    }

    public async Task<ProductDto?> UpdateProductAsync(Guid id, UpdateProductRequest request)
    {
        var product = await _productRepository.GetByIdAsync(id);
        if (product == null)
        {
            return null;
        }

        if (request.Name != null)
            product.Name = request.Name;
        if (request.Description != null)
            product.Description = request.Description;
        if (request.Price.HasValue)
            product.Price = request.Price.Value;
        if (request.OriginalPrice.HasValue)
            product.OriginalPrice = request.OriginalPrice.Value;
        if (request.StockQuantity.HasValue)
            product.StockQuantity = request.StockQuantity.Value;
        if (request.ImageUrl != null)
            product.ImageUrl = request.ImageUrl;
        if (request.CategoryId.HasValue)
            product.CategoryId = request.CategoryId.Value;
        if (request.IsActive.HasValue)
            product.IsActive = request.IsActive.Value;

        product.UpdatedAt = DateTime.UtcNow;
        _productRepository.Update(product);

        var updated = await _productRepository.GetByIdWithCategoryAsync(id);
        return updated != null ? MapToProductDto(updated) : null;
    }

    public async Task<bool> DeleteProductAsync(Guid id)
    {
        var product = await _productRepository.GetByIdAsync(id);
        if (product == null)
        {
            return false;
        }

        // Soft delete by setting IsActive to false
        product.IsActive = false;
        product.UpdatedAt = DateTime.UtcNow;
        _productRepository.Update(product);
        return true;
    }

    private static ProductDto MapToProductDto(Product product)
    {
        return new ProductDto
        {
            Id = product.Id,
            Name = product.Name,
            Description = product.Description,
            Price = product.Price,
            OriginalPrice = product.OriginalPrice,
            StockQuantity = product.StockQuantity,
            ImageUrl = product.ImageUrl,
            CategoryId = product.CategoryId,
            CategoryName = product.Category?.Name ?? string.Empty,
            Rating = product.Rating,
            ReviewCount = product.ReviewCount,
            IsActive = product.IsActive,
            CreatedAt = product.CreatedAt
        };
    }
}
