using ElectroMart.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace ElectroMart.Infrastructure.Data;

public static class DataSeeder
{
    public static async Task SeedAsync(ElectroMartDbContext context)
    {
        // 1. Seed Categories FIRST
        var categoryMap = await SeedCategoriesAsync(context);

        if (!categoryMap.Any())
        {
            throw new Exception("Categories seeding failed or returned no data. Products cannot be seeded without categories.");
        }

        // 2. Seed Products AFTER categories exist
        await SeedProductsAsync(context, categoryMap);

        // 3. Seed some dummy Orders for Analytics
        await SeedOrdersAsync(context);
    }

    private static async Task SeedOrdersAsync(ElectroMartDbContext context)
    {
        if (await context.Orders.AnyAsync()) return;

        var random = new Random();
        var users = await context.Users.Where(u => u.Email != "admin@gmail.com").ToListAsync();
        var products = await context.Products.Take(20).ToListAsync();

        if (!users.Any() || !products.Any()) return;

        var statuses = new[] { "Completed", "Processing", "Shipped", "Delivered" };
        var paymentMethods = new[] { "razorpay", "cod" };

        for (int i = 0; i < 50; i++)
        {
            var user = users[random.Next(users.Count)];
            var orderDate = DateTime.UtcNow.AddDays(-random.Next(0, 30));
            
            var order = new Order
            {
                Id = Guid.NewGuid(),
                UserId = user.Id,
                TotalAmount = 0, // Will calculate
                Status = statuses[random.Next(statuses.Length)],
                ShippingAddress = "Dummy Address " + i,
                ShippingCity = "City " + i,
                ShippingPostalCode = "123456",
                ShippingCountry = "India",
                PaymentMethod = paymentMethods[random.Next(paymentMethods.Length)],
                PaymentStatus = "Paid",
                CreatedAt = orderDate,
                OrderItems = new List<OrderItem>()
            };

            var itemCount = random.Next(1, 4);
            decimal total = 0;

            for (int j = 0; j < itemCount; j++)
            {
                var product = products[random.Next(products.Count)];
                var quantity = random.Next(1, 3);
                var unitPrice = product.Price;
                var totalPrice = unitPrice * quantity;

                order.OrderItems.Add(new OrderItem
                {
                    ProductId = product.Id,
                    Quantity = quantity,
                    UnitPrice = unitPrice,
                    TotalPrice = totalPrice
                });

                total += totalPrice;
            }

            order.TotalAmount = total;
            context.Orders.Add(order);
        }

        await context.SaveChangesAsync();
    }

    private static async Task<Dictionary<string, int>> SeedCategoriesAsync(ElectroMartDbContext context)
    {
        var categories = new List<Category>
        {
            new Category { Name = "Laptops", Description = "Premium laptops, ultrabooks, and gaming notebooks", ImageUrl = "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800" },
            new Category { Name = "Smartphones", Description = "Latest flagship and budget-friendly mobile phones", ImageUrl = "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800" },
            new Category { Name = "Headphones", Description = "Noise-canceling, audiophile, and wireless headphones", ImageUrl = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800" },
            new Category { Name = "Smart Watches", Description = "Advanced smart watches and fitness trackers", ImageUrl = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800" },
            new Category { Name = "Gaming Accessories", Description = "High-performance gaming mice, keyboards, and gear", ImageUrl = "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=800" },
            new Category { Name = "Cameras", Description = "Professional DSLRs, mirrorless, and action cameras", ImageUrl = "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800" },
            new Category { Name = "Monitors", Description = "High-refresh rate gaming and color-accurate monitors", ImageUrl = "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800" },
            new Category { Name = "Computer Accessories", Description = "Keyboards, mice, hubs, and other peripherals", ImageUrl = "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800" }
        };

        // NOTE: ToHashSetAsync() is NOT available in EF Core 8.0 (introduced in 9.0).
        // Using ToListAsync() followed by ToHashSet() from System.Linq is the standard pattern for EF Core 8.0.
        var existingCategoryNames = await context.Categories.Select(c => c.Name).ToListAsync();
        var existingNamesSet = existingCategoryNames.ToHashSet();
        
        var newCategories = categories.Where(c => !existingNamesSet.Contains(c.Name)).ToList();

        if (newCategories.Any())
        {
            await context.Categories.AddRangeAsync(newCategories);
            await context.SaveChangesAsync();
        }

        // Return a map of Name -> ID for product lookup
        return await context.Categories.ToDictionaryAsync(c => c.Name, c => c.Id);
    }

    private static async Task SeedProductsAsync(ElectroMartDbContext context, Dictionary<string, int> categoryMap)
    {
        // More robust check: only seed if we have very few products
        if (await context.Products.CountAsync() > 20) return;

        var random = new Random();
        var products = new List<Product>();

        string[] laptopModels = { "ZenBook", "Pavilion", "Latitude", "Inspiron", "Blade", "Predator", "Legion", "Swift", "Surface", "Envy", "Spectre", "Alienware" };
        string[] phoneModels = { "Pixel", "Galaxy", "iPhone", "Edge", "Vibe", "Neo", "Lite", "Ultra", "Max", "Fold", "Flip" };
        string[] brands = { "Asus", "HP", "Dell", "Microsoft", "Razer", "Acer", "Lenovo", "Samsung", "Apple", "Google", "Sony", "Bose", "Sennheiser", "Logitech", "Corsair", "Canon", "Nikon", "LG", "MSI", "Gigabyte" };

        string[] laptopImages = {
            "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800",
            "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800",
            "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=800"
        };
        string[] phoneImages = {
            "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800",
            "https://images.unsplash.com/photo-1595941069915-4ebc5197c14a?w=800"
        };

        var existingNamesList = await context.Products.Select(p => p.Name).ToListAsync();
        var existingNames = existingNamesList.ToHashSet();

        // Generate products across categories
        for (int i = 0; i < 100; i++)
        {
            var brand = brands[random.Next(brands.Length)];
            var categoryName = categoryMap.Keys.ElementAt(i % categoryMap.Count);
            var model = (categoryName == "Laptops") ? laptopModels[random.Next(laptopModels.Length)] : phoneModels[random.Next(phoneModels.Length)];
            
            var productName = $"{brand} {model} {i+1} {Guid.NewGuid().ToString().ToUpper().Substring(0, 4)}";
            
            if (existingNames.Contains(productName)) continue;

            decimal price = 299m + (decimal)random.NextDouble() * 2000m;
            
            var product = new Product
            {
                Id = Guid.NewGuid(),
                Name = productName,
                Description = $"High-quality {categoryName} from {brand}. Featuring cutting-edge technology and premium build quality for professional users.",
                Price = Math.Round(price, 2),
                OriginalPrice = i % 3 == 0 ? Math.Round(price * 1.2m, 2) : null,
                StockQuantity = random.Next(10, 500),
                ImageUrl = categoryName == "Laptops" ? laptopImages[random.Next(laptopImages.Length)] : phoneImages[random.Next(phoneImages.Length)],
                CategoryId = categoryMap[categoryName],
                Rating = Math.Round(3.5m + (decimal)random.NextDouble() * 1.5m, 2),
                ReviewCount = random.Next(50, 5000),
                CreatedAt = DateTime.UtcNow,
                IsActive = true
            };

            products.Add(product);
            existingNames.Add(productName);
        }

        if (products.Any())
        {
            await context.Products.AddRangeAsync(products);
            await context.SaveChangesAsync();
        }
    }
}
