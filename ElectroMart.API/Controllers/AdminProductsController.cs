using ElectroMart.API.Helpers;
using ElectroMart.Core.DTOs;
using ElectroMart.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ElectroMart.API.Controllers;

/// <summary>
/// Admin Products controller for inventory management
/// </summary>
[ApiController]
[Route("api/admin/products")]
[Authorize(Roles = "Admin")]
public class AdminProductsController : ControllerBase
{
    private readonly IProductService _productService;

    public AdminProductsController(IProductService productService)
    {
        _productService = productService;
    }

    /// <summary>
    /// Get all products (including inactive ones) for admin
    /// </summary>
    [HttpGet]
    public async Task<IActionResult> GetAllProducts([FromQuery] ProductFilterRequest filter)
    {
        // Admin might want to see inactive products too, 
        // but for now we reuse the service method.
        // In a real app, we might have a specific GetAdminProductsAsync
        var result = await _productService.GetProductsAsync(filter);
        return Ok(ApiResponse.SuccessResponse(result, "Admin products retrieved successfully"));
    }

    /// <summary>
    /// Create a new product
    /// </summary>
    [HttpPost]
    public async Task<IActionResult> CreateProduct([FromBody] CreateProductRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Name))
        {
            return BadRequest(ApiResponse.ErrorResponse("Product name is required"));
        }

        var product = await _productService.CreateProductAsync(request);
        return CreatedAtAction("GetProduct", "Products", new { id = product.Id }, ApiResponse.SuccessResponse(product, "Product created successfully"));
    }

    /// <summary>
    /// Update a product
    /// </summary>
    [HttpPut("{id:guid}")]
    public async Task<IActionResult> UpdateProduct(Guid id, [FromBody] UpdateProductRequest request)
    {
        var product = await _productService.UpdateProductAsync(id, request);

        if (product == null)
        {
            return NotFound(ApiResponse.ErrorResponse("Product not found"));
        }

        return Ok(ApiResponse.SuccessResponse(product, "Product updated successfully"));
    }

    /// <summary>
    /// Delete a product (Soft Delete)
    /// </summary>
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteProduct(Guid id)
    {
        var result = await _productService.DeleteProductAsync(id);

        if (!result)
        {
            return NotFound(ApiResponse.ErrorResponse("Product not found"));
        }

        return Ok(ApiResponse.SuccessResponse(null, "Product deleted successfully"));
    }
}
