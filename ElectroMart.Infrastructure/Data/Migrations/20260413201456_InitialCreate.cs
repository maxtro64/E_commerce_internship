using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace ElectroMart.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Categories",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    ImageUrl = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Categories", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Roles",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Roles", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Products",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    Price = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    OriginalPrice = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: true),
                    StockQuantity = table.Column<int>(type: "int", nullable: false),
                    ImageUrl = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    CategoryId = table.Column<int>(type: "int", nullable: false),
                    Rating = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    ReviewCount = table.Column<int>(type: "int", nullable: false),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Products", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Products_Categories_CategoryId",
                        column: x => x.CategoryId,
                        principalTable: "Categories",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "Users",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Email = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false),
                    Name = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    GoogleId = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: true),
                    ImageUrl = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    RoleId = table.Column<int>(type: "int", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Users", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Users_Roles_RoleId",
                        column: x => x.RoleId,
                        principalTable: "Roles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "CartItems",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    UserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ProductId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Quantity = table.Column<int>(type: "int", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CartItems", x => x.Id);
                    table.ForeignKey(
                        name: "FK_CartItems_Products_ProductId",
                        column: x => x.ProductId,
                        principalTable: "Products",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_CartItems_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Orders",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    UserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Status = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    TotalAmount = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    ShippingAddress = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ShippingCity = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    ShippingPostalCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: true),
                    ShippingCountry = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    PaymentMethod = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: true),
                    PaymentStatus = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Notes = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Orders", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Orders_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "OrderItems",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    OrderId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ProductId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Quantity = table.Column<int>(type: "int", nullable: false),
                    UnitPrice = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    TotalPrice = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_OrderItems", x => x.Id);
                    table.ForeignKey(
                        name: "FK_OrderItems_Orders_OrderId",
                        column: x => x.OrderId,
                        principalTable: "Orders",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_OrderItems_Products_ProductId",
                        column: x => x.ProductId,
                        principalTable: "Products",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.InsertData(
                table: "Categories",
                columns: new[] { "Id", "CreatedAt", "Description", "ImageUrl", "Name" },
                values: new object[,]
                {
                    { 1, new DateTime(2026, 4, 13, 20, 14, 56, 385, DateTimeKind.Utc).AddTicks(9236), "Laptops and notebooks", "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400", "Laptops" },
                    { 2, new DateTime(2026, 4, 13, 20, 14, 56, 385, DateTimeKind.Utc).AddTicks(9239), "Mobile phones and accessories", "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400", "Smartphones" },
                    { 3, new DateTime(2026, 4, 13, 20, 14, 56, 385, DateTimeKind.Utc).AddTicks(9240), "Headphones, speakers, and audio equipment", "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400", "Audio" },
                    { 4, new DateTime(2026, 4, 13, 20, 14, 56, 385, DateTimeKind.Utc).AddTicks(9242), "Gaming consoles and accessories", "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=400", "Gaming" },
                    { 5, new DateTime(2026, 4, 13, 20, 14, 56, 385, DateTimeKind.Utc).AddTicks(9244), "Smart watches and fitness trackers", "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400", "Wearables" },
                    { 6, new DateTime(2026, 4, 13, 20, 14, 56, 385, DateTimeKind.Utc).AddTicks(9245), "Digital cameras and photography gear", "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400", "Cameras" }
                });

            migrationBuilder.InsertData(
                table: "Roles",
                columns: new[] { "Id", "Description", "Name" },
                values: new object[,]
                {
                    { 1, "Regular user with shopping permissions", "User" },
                    { 2, "Administrator with full access", "Admin" }
                });

            migrationBuilder.InsertData(
                table: "Products",
                columns: new[] { "Id", "CategoryId", "CreatedAt", "Description", "ImageUrl", "IsActive", "Name", "OriginalPrice", "Price", "Rating", "ReviewCount", "StockQuantity", "UpdatedAt" },
                values: new object[,]
                {
                    { new Guid("a1b2c3d4-e5f6-7890-abcd-ef1234567801"), 1, new DateTime(2026, 4, 13, 20, 14, 56, 385, DateTimeKind.Utc).AddTicks(9288), "Apple MacBook Pro with M3 chip, 14-inch Liquid Retina XDR display, 18-hour battery life. Perfect for professionals and creative workflows.", "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600", true, "MacBook Pro 14\" M3", 2199.00m, 1999.00m, 4.9m, 1284, 25, null },
                    { new Guid("a1b2c3d4-e5f6-7890-abcd-ef1234567802"), 1, new DateTime(2026, 4, 13, 20, 14, 56, 385, DateTimeKind.Utc).AddTicks(9294), "Dell XPS 15 featuring 13th Gen Intel Core processors, OLED display option, and premium aluminum design.", "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600", true, "Dell XPS 15", null, 1499.00m, 4.7m, 856, 42, null },
                    { new Guid("a1b2c3d4-e5f6-7890-abcd-ef1234567803"), 1, new DateTime(2026, 4, 13, 20, 14, 56, 385, DateTimeKind.Utc).AddTicks(9298), "Powerful gaming laptop with AMD Ryzen 9 processor and NVIDIA RTX 4070 graphics in a compact 14-inch design.", "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600", true, "ASUS ROG Zephyrus G14", 1799.00m, 1699.00m, 4.6m, 542, 18, null },
                    { new Guid("a1b2c3d4-e5f6-7890-abcd-ef1234567804"), 1, new DateTime(2026, 4, 13, 20, 14, 56, 385, DateTimeKind.Utc).AddTicks(9301), "Ultra-lightweight business laptop with 12th Gen Intel processor, legendary keyboard, and MIL-STD durability.", "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600", true, "Lenovo ThinkPad X1 Carbon", null, 1299.00m, 4.8m, 923, 35, null },
                    { new Guid("a1b2c3d4-e5f6-7890-abcd-ef1234567805"), 2, new DateTime(2026, 4, 13, 20, 14, 56, 385, DateTimeKind.Utc).AddTicks(9305), "Apple's latest flagship with A17 Pro chip, titanium design, 5x optical zoom camera, and Action button.", "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600", true, "iPhone 15 Pro Max", null, 1199.00m, 4.9m, 2156, 50, null },
                    { new Guid("a1b2c3d4-e5f6-7890-abcd-ef1234567806"), 2, new DateTime(2026, 4, 13, 20, 14, 56, 385, DateTimeKind.Utc).AddTicks(9310), "Samsung's premium flagship with AI features, 200MP camera, S Pen, and Galaxy AI capabilities.", "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600", true, "Samsung Galaxy S24 Ultra", 1199.00m, 1099.00m, 4.8m, 1872, 38, null },
                    { new Guid("a1b2c3d4-e5f6-7890-abcd-ef1234567807"), 2, new DateTime(2026, 4, 13, 20, 14, 56, 385, DateTimeKind.Utc).AddTicks(9313), "Pure Android experience with Tensor G3 chip, best-in-class camera AI, and 7 years of updates.", "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600", true, "Google Pixel 8 Pro", 999.00m, 899.00m, 4.7m, 934, 28, null },
                    { new Guid("a1b2c3d4-e5f6-7890-abcd-ef1234567808"), 2, new DateTime(2026, 4, 13, 20, 14, 56, 385, DateTimeKind.Utc).AddTicks(9317), "Fast and smooth flagship killer with Snapdragon 8 Gen 3, Hasselblad camera, and 100W charging.", "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600", true, "OnePlus 12", null, 749.00m, 4.6m, 678, 45, null },
                    { new Guid("a1b2c3d4-e5f6-7890-abcd-ef1234567809"), 3, new DateTime(2026, 4, 13, 20, 14, 56, 385, DateTimeKind.Utc).AddTicks(9320), "Industry-leading noise canceling headphones with exceptional sound quality and 30-hour battery life.", "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=600", true, "Sony WH-1000XM5", 399.00m, 349.00m, 4.8m, 3241, 65, null },
                    { new Guid("a1b2c3d4-e5f6-7890-abcd-ef1234567810"), 3, new DateTime(2026, 4, 13, 20, 14, 56, 385, DateTimeKind.Utc).AddTicks(9378), "Active Noise Cancellation, Adaptive Audio, personalized spatial audio, and USB-C charging case.", "https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=600", true, "Apple AirPods Pro 2", null, 249.00m, 4.7m, 4523, 120, null },
                    { new Guid("a1b2c3d4-e5f6-7890-abcd-ef1234567811"), 3, new DateTime(2026, 4, 13, 20, 14, 56, 385, DateTimeKind.Utc).AddTicks(9381), "Powerful portable speaker with deep bass, 20-hour battery, and premium design.", "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600", true, "Bose SoundLink Max", null, 399.00m, 4.6m, 567, 32, null },
                    { new Guid("a1b2c3d4-e5f6-7890-abcd-ef1234567812"), 3, new DateTime(2026, 4, 13, 20, 14, 56, 385, DateTimeKind.Utc).AddTicks(9384), "Open-back audiophile headphones for critical listening with reference-class sound quality.", "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600", true, "Sennheiser HD 660S2", 699.00m, 599.00m, 4.9m, 234, 15, null },
                    { new Guid("a1b2c3d4-e5f6-7890-abcd-ef1234567813"), 4, new DateTime(2026, 4, 13, 20, 14, 56, 385, DateTimeKind.Utc).AddTicks(9388), "Next-gen gaming console with 4K gaming, ray tracing, and the largest library of games.", "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=600", true, "PlayStation 5 Slim", 499.00m, 449.00m, 4.9m, 5634, 22, null },
                    { new Guid("a1b2c3d4-e5f6-7890-abcd-ef1234567814"), 4, new DateTime(2026, 4, 13, 20, 14, 56, 385, DateTimeKind.Utc).AddTicks(9392), "Most powerful Xbox ever with 12 teraflops, 4K 120fps gaming, and Quick Resume.", "https://images.unsplash.com/photo-1621259182978-fbf93132d53d?w=600", true, "Xbox Series X", null, 499.00m, 4.8m, 4212, 30, null },
                    { new Guid("a1b2c3d4-e5f6-7890-abcd-ef1234567815"), 4, new DateTime(2026, 4, 13, 20, 14, 56, 385, DateTimeKind.Utc).AddTicks(9395), "Premium handheld gaming with vibrant OLED screen, enhanced audio, and 64GB storage.", "https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?w=600", true, "Nintendo Switch OLED", null, 349.00m, 4.7m, 3891, 55, null },
                    { new Guid("a1b2c3d4-e5f6-7890-abcd-ef1234567816"), 4, new DateTime(2026, 4, 13, 20, 14, 56, 385, DateTimeKind.Utc).AddTicks(9399), "Premium mechanical gaming keyboard with adjustable actuation switches and OLED smart display.", "https://images.unsplash.com/photo-1595225476474-87563907a212?w=600", true, "SteelSeries Apex Pro", 229.00m, 199.00m, 4.6m, 1123, 48, null },
                    { new Guid("a1b2c3d4-e5f6-7890-abcd-ef1234567817"), 5, new DateTime(2026, 4, 13, 20, 14, 56, 385, DateTimeKind.Utc).AddTicks(9404), "The most rugged and capable Apple Watch with precision dual-frequency GPS and 36-hour battery.", "https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=600", true, "Apple Watch Ultra 2", null, 799.00m, 4.8m, 1567, 40, null },
                    { new Guid("a1b2c3d4-e5f6-7890-abcd-ef1234567818"), 5, new DateTime(2026, 4, 13, 20, 14, 56, 385, DateTimeKind.Utc).AddTicks(9407), "Advanced health monitoring, Wear OS, and premium design with rotating bezel.", "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600", true, "Samsung Galaxy Watch 6", 369.00m, 329.00m, 4.5m, 892, 52, null },
                    { new Guid("a1b2c3d4-e5f6-7890-abcd-ef1234567819"), 5, new DateTime(2026, 4, 13, 20, 14, 56, 385, DateTimeKind.Utc).AddTicks(9411), "Multisport GPS watch with solar charging, advanced training features, and sapphire edition.", "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=600", true, "Garmin Fenix 7X", 999.00m, 899.00m, 4.7m, 678, 25, null },
                    { new Guid("a1b2c3d4-e5f6-7890-abcd-ef1234567820"), 5, new DateTime(2026, 4, 13, 20, 14, 56, 385, DateTimeKind.Utc).AddTicks(9414), "Advanced fitness tracker with Google apps, ECG app, and built-in GPS.", "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=600", true, "Fitbit Charge 6", null, 159.00m, 4.4m, 1234, 85, null },
                    { new Guid("a1b2c3d4-e5f6-7890-abcd-ef1234567821"), 6, new DateTime(2026, 4, 13, 20, 14, 56, 385, DateTimeKind.Utc).AddTicks(9423), "Full-frame mirrorless camera with 33MP sensor, advanced AF, and 4K 60p video.", "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600", true, "Sony A7 IV", 2699.00m, 2499.00m, 4.9m, 567, 12, null },
                    { new Guid("a1b2c3d4-e5f6-7890-abcd-ef1234567822"), 6, new DateTime(2026, 4, 13, 20, 14, 56, 385, DateTimeKind.Utc).AddTicks(9426), "Professional mirrorless with 40fps shooting, 6K raw video, and class-leading stabilization.", "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=600", true, "Canon EOS R6 Mark II", null, 2299.00m, 4.8m, 423, 18, null },
                    { new Guid("a1b2c3d4-e5f6-7890-abcd-ef1234567823"), 6, new DateTime(2026, 4, 13, 20, 14, 56, 385, DateTimeKind.Utc).AddTicks(9430), "Ultimate action camera with HDR video,HyperSmooth 6.0 stabilization, and 5.3K recording.", "https://images.unsplash.com/photo-1564466809058-bf4114d55352?w=600", true, "GoPro Hero 12 Black", 449.00m, 399.00m, 4.7m, 1567, 65, null },
                    { new Guid("a1b2c3d4-e5f6-7890-abcd-ef1234567824"), 6, new DateTime(2026, 4, 13, 20, 14, 56, 385, DateTimeKind.Utc).AddTicks(9433), "Compact drone under 250g with 4K HDR video, obstacle avoidance, and 34-min flight time.", "https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=600", true, "DJI Mini 4 Pro", 799.00m, 759.00m, 4.8m, 892, 28, null }
                });

            migrationBuilder.CreateIndex(
                name: "IX_CartItems_ProductId",
                table: "CartItems",
                column: "ProductId");

            migrationBuilder.CreateIndex(
                name: "IX_CartItems_UserId_ProductId",
                table: "CartItems",
                columns: new[] { "UserId", "ProductId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Categories_Name",
                table: "Categories",
                column: "Name",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_OrderItems_OrderId",
                table: "OrderItems",
                column: "OrderId");

            migrationBuilder.CreateIndex(
                name: "IX_OrderItems_ProductId",
                table: "OrderItems",
                column: "ProductId");

            migrationBuilder.CreateIndex(
                name: "IX_Orders_UserId",
                table: "Orders",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_Products_CategoryId",
                table: "Products",
                column: "CategoryId");

            migrationBuilder.CreateIndex(
                name: "IX_Roles_Name",
                table: "Roles",
                column: "Name",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Users_Email",
                table: "Users",
                column: "Email",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Users_GoogleId",
                table: "Users",
                column: "GoogleId",
                unique: true,
                filter: "[GoogleId] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_Users_RoleId",
                table: "Users",
                column: "RoleId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "CartItems");

            migrationBuilder.DropTable(
                name: "OrderItems");

            migrationBuilder.DropTable(
                name: "Orders");

            migrationBuilder.DropTable(
                name: "Products");

            migrationBuilder.DropTable(
                name: "Users");

            migrationBuilder.DropTable(
                name: "Categories");

            migrationBuilder.DropTable(
                name: "Roles");
        }
    }
}
