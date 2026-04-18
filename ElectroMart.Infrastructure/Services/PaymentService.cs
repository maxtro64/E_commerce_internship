using System.Security.Cryptography;
using System.Text;
using ElectroMart.Core.DTOs;
using ElectroMart.Core.Entities;
using ElectroMart.Core.Interfaces;
using ElectroMart.Infrastructure.Data;
using Razorpay.Api;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

namespace ElectroMart.Infrastructure.Services;

public class PaymentService : IPaymentService
{
    private readonly ElectroMartDbContext _context;
    private readonly IConfiguration _configuration;
    private readonly string _keyId;
    private readonly string _keySecret;

    public PaymentService(ElectroMartDbContext context, IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
        _keyId = configuration["Razorpay:KeyId"] ?? "";
        _keySecret = configuration["Razorpay:KeySecret"] ?? "";
    }

    public async Task<CreatePaymentOrderResponse?> CreateRazorpayOrderAsync(decimal amount, string currency = "INR")
    {
        if (string.IsNullOrEmpty(_keyId) || string.IsNullOrEmpty(_keySecret) || 
            _keyId.Contains("HERE") || _keySecret.Contains("HERE"))
        {
            Console.Error.WriteLine("CRITICAL: Razorpay API keys are not configured or still using placeholders. Please update Razorpay:KeyId and Razorpay:KeySecret in appsettings.json.");
            return null;
        }

        try
        {
            var client = new RazorpayClient(_keyId, _keySecret);

            // FIX: Use client.Order.Create() which calls the Razorpay API.
            // Previously: new Order(client, dict) — this just instantiates a local object
            // and never contacts Razorpay, so ["id"] is always null/crashes.
            var orderAttributes = new Dictionary<string, object>
            {
                { "amount", (long)(amount * 100) }, // amount in paise
                { "currency", currency },
                { "payment_capture", 1 }
            };

            var razorpayOrder = await Task.Run(() => client.Order.Create(orderAttributes));
            var orderId = razorpayOrder["id"].ToString();

            if (string.IsNullOrEmpty(orderId))
            {
                Console.Error.WriteLine("Razorpay returned an empty order ID.");
                return null;
            }

            return new CreatePaymentOrderResponse
            {
                OrderId = orderId,
                Amount = amount,
                Currency = currency
            };
        }
        catch (Exception ex)
        {
            Console.Error.WriteLine($"Razorpay order creation failed: {ex.Message}");
            return null;
        }
    }

    public async Task<VerifyPaymentResponse> VerifyPaymentAsync(VerifyPaymentRequest request)
    {
        if (string.IsNullOrEmpty(_keyId) || string.IsNullOrEmpty(_keySecret))
        {
            return new VerifyPaymentResponse { Success = false, Message = "Payment configuration missing" };
        }

        try
        {
            // PHASE 8: Debug Logging
            Console.WriteLine($"Verifying Payment: Order={request.razorpay_order_id}, Payment={request.razorpay_payment_id}, Signature={request.razorpay_signature}");

            // PHASE 2 & 3: Fix Signature Verification
            var payload = request.razorpay_order_id + "|" + request.razorpay_payment_id;
            var generatedSignature = GenerateHmacSHA256(payload, _keySecret);

            if (generatedSignature != request.razorpay_signature)
            {
                Console.WriteLine($"Signature Mismatch! Generated: {generatedSignature}, Received: {request.razorpay_signature}");
                return new VerifyPaymentResponse { Success = false, Message = "Invalid payment signature" };
            }

            // PHASE 3: Fetch using RazorpayOrderId
            var order = await _context.Orders
                .FirstOrDefaultAsync(o => o.RazorpayOrderId == request.razorpay_order_id);

            if (order == null)
            {
                // Fallback to internal ID if provided
                order = await _context.Orders.FindAsync(request.orderId);
            }

            if (order == null)
            {
                return new VerifyPaymentResponse { Success = false, Message = "Order not found" };
            }

            // CRITICAL: Update Order status FIRST — this must succeed
            order.Status = "Paid";
            order.PaymentStatus = "Paid";
            order.RazorpayPaymentId = request.razorpay_payment_id;
            order.RazorpaySignature = request.razorpay_signature;
            order.UpdatedAt = DateTime.UtcNow;
            
            await _context.SaveChangesAsync();
            Console.WriteLine($"Payment Verified & Order {order.Id} marked Paid");

            // NON-CRITICAL: Log the transaction separately so a missing table
            // doesn't roll back the order status update above
            try
            {
                _context.Transactions.Add(new Transaction {
                    Id = Guid.NewGuid(),
                    UserId = order.UserId,
                    OrderId = order.Id,
                    PaymentId = request.razorpay_payment_id,
                    Amount = order.TotalAmount,
                    Status = "Success",
                    CreatedAt = DateTime.UtcNow
                });
                await _context.SaveChangesAsync();
            }
            catch (Exception txEx)
            {
                // Log but don't fail — the payment was verified and order is marked Paid
                Console.WriteLine($"Transaction logging failed (non-critical): {txEx.Message}");
            }

            return new VerifyPaymentResponse { Success = true, Message = "Payment verified successfully" };
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Payment Verification CRASH: {ex.Message}");
            return new VerifyPaymentResponse { Success = false, Message = $"Verification error: {ex.Message}" };
        }
    }

    private string GenerateHmacSHA256(string data, string key)
    {
        using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(key));
        var hash = hmac.ComputeHash(Encoding.UTF8.GetBytes(data));
        return BitConverter.ToString(hash).Replace("-", "").ToLower();
    }


}