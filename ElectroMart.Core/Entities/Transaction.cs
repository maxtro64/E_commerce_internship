using System;

namespace ElectroMart.Core.Entities;

public class Transaction
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public Guid OrderId { get; set; }
    public string PaymentId { get; set; } = string.Empty; // Razorpay Payment ID
    public decimal Amount { get; set; }
    public string Status { get; set; } = "Success";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public User? User { get; set; }
    public Order? Order { get; set; }
}
