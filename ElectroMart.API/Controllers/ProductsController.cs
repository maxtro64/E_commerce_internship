using ElectroMart.API.Helpers;
using ElectroMart.Core.DTOs;
using ElectroMart.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ElectroMart.API.Controllers;

/// <summary>
/// Products controller
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly IProductService _productService;

    public ProductsController(IProductService productService)
    {
        _productService = productService;
    }

    /// <summary>
    /// Get paginated products with filters
    /// </summary>
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetProducts([FromQuery] ProductFilterRequest filter)
    {
        var result = await _productService.GetProductsAsync(filter);
        return Ok(ApiResponse.SuccessResponse(result, "Products retrieved successfully"));
    }

    /// <summary>
    /// Get featured products
    /// </summary>
    [HttpGet("featured")]
    [AllowAnonymous]
    public async Task<IActionResult> GetFeaturedProducts([FromQuery] int count = 8)
    {
        var products = await _productService.GetFeaturedProductsAsync(count);
        return Ok(ApiResponse.SuccessResponse(products, "Featured products retrieved successfully"));
    }

    /// <summary>
    /// Get product by ID
    /// </summary>
    [HttpGet("{id:guid}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetProduct(Guid id)
    {
        var product = await _productService.GetProductByIdAsync(id);

        if (product == null)
        {
            return NotFound(ApiResponse.ErrorResponse("Product not found"));
        }

        return Ok(ApiResponse.SuccessResponse(product, "Product retrieved successfully"));
    }

}
