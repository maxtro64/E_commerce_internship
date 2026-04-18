using System.Security.Claims;
using ElectroMart.API.Helpers;
using ElectroMart.Core.DTOs;
using ElectroMart.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ElectroMart.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PaymentController : ControllerBase
{
    private readonly IPaymentService _paymentService;
    private readonly IOrderService _orderService;

    public PaymentController(IPaymentService paymentService, IOrderService orderService)
    {
        _paymentService = paymentService;
        _orderService = orderService;
    }

    /// <summary>
    /// Create a Razorpay order. Requires authentication.
    /// </summary>
    [HttpPost("create-order")]
    [Authorize] // FIX: was [AllowAnonymous] — payment orders should require auth
    public async Task<IActionResult> CreateOrder([FromBody] CreatePaymentOrderRequest request)
    {
        if (request.Amount <= 0)
        {
            return BadRequest(ApiResponse.ErrorResponse("Invalid amount. Amount must be greater than 0."));
        }

        var result = await _paymentService.CreateRazorpayOrderAsync(request.Amount, request.Currency ?? "INR");

        if (result == null)
        {
            return BadRequest(ApiResponse.ErrorResponse(
                "Failed to create payment order. Check that Razorpay API keys are configured correctly in appsettings.json."));
        }

        return Ok(ApiResponse.SuccessResponse(result, "Payment order created"));
    }

    /// <summary>
    /// Verify a Razorpay payment after the popup completes. Requires authentication.
    /// </summary>
    [HttpPost("verify")]
    [Authorize]
    public async Task<IActionResult> VerifyPayment([FromBody] VerifyPaymentRequest request)
    {
        // PHASE 4: Controller Validation
        if (request == null ||
            string.IsNullOrEmpty(request.razorpay_order_id) ||
            string.IsNullOrEmpty(request.razorpay_payment_id) ||
            string.IsNullOrEmpty(request.razorpay_signature))
        {
            Console.WriteLine("Invalid Verification Payload received");
            return BadRequest(ApiResponse.ErrorResponse("Invalid payment data: razorpay_order_id, razorpay_payment_id, and razorpay_signature are required."));
        }

        var result = await _paymentService.VerifyPaymentAsync(request);

        if (!result.Success)
        {
            return BadRequest(ApiResponse.ErrorResponse(result.Message));
        }

        return Ok(ApiResponse.SuccessResponse(result, "Payment verified successfully"));
    }
}