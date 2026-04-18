using System.Security.Claims;
using System.Text;
using ElectroMart.API.Helpers;
using ElectroMart.API.Middleware;
using ElectroMart.Core.Interfaces;
using ElectroMart.Infrastructure;
using ElectroMart.Infrastructure.Data;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container

// Add controllers
builder.Services.AddControllers();

// Add Infrastructure services (Repositories and Services)
builder.Services.AddInfrastructure(builder.Configuration);

// Add JWT Helper
builder.Services.Configure<JwtSettings>(builder.Configuration.GetSection("JwtSettings"));
builder.Services.AddSingleton<IJwtHelper, JwtHelper>();

// Add Authentication
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(builder.Configuration["JwtSettings:Secret"]!)),
        ValidateIssuer = true,
        ValidIssuer = builder.Configuration["JwtSettings:Issuer"],
        ValidateAudience = true,
        ValidAudience = builder.Configuration["JwtSettings:Audience"],
        ValidateLifetime = true,
        ClockSkew = TimeSpan.Zero,
        RoleClaimType = ClaimTypes.Role,
        NameClaimType = ClaimTypes.NameIdentifier
    };
});

// Add Authorization policies
builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("Admin", policy => policy.RequireRole("Admin"));
    options.AddPolicy("User", policy => policy.RequireRole("User", "Admin"));
});

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.WithOrigins(
            "http://localhost:3000", "http://localhost:3001",
            "http://127.0.0.1:3000", "http://127.0.0.1:3001",
            "https://localhost:3000", "https://localhost:3001",
            "https://127.0.0.1:3000", "https://127.0.0.1:3001"
        )
              .AllowAnyMethod()
              .AllowAnyHeader()
              .AllowCredentials();
    });
});

// Add Swagger
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "ElectroMart API",
        Version = "v1",
        Description = "Electronics E-Commerce Marketplace API"
    });

    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme. Enter 'Bearer' [space] and then your token.",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });

    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

var app = builder.Build();

// Configure the HTTP request pipeline

// Use Exception Handling Middleware (first to catch all exceptions)
app.UseExceptionHandling();

// Use Response Wrapping Middleware
app.UseResponseWrapping();

// FIX: Security Headers for Mixed Content handling
// This allows the browser to load mixed content for localhost development
app.Use(async (context, next) =>
{
    // Add headers to handle mixed content during development
    context.Response.Headers.Append("X-Content-Type-Options", "nosniff");
    context.Response.Headers.Append("X-Frame-Options", "SAMEORIGIN");
    context.Response.Headers.Append("X-XSS-Protection", "1; mode=block");
    
    // Allow mixed content for localhost (development only)
    // This is safe because localhost is trusted
    if (context.Request.Host.Host.Contains("localhost") || 
        context.Request.Host.Host.Contains("127.0.0.1"))
    {
        context.Response.Headers.Append("Content-Security-Policy", 
            "frame-ancestors 'self' https://api.razorpay.com https://checkout.razorpay.com;");
    }
    
    await next();
});

// Enable Swagger in all environments for testing
app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "ElectroMart API v1");
    c.RoutePrefix = string.Empty; // Set Swagger UI at the root
});

// Use CORS
app.UseCors("AllowAll");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

// Seed Database
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    var logger = services.GetRequiredService<ILogger<Program>>();
    var context = services.GetRequiredService<ElectroMartDbContext>();

    try
    {
        logger.LogInformation("Ensuring database is created (SQLite)...");
        await context.Database.EnsureCreatedAsync();
        
        // FIX: EnsureCreatedAsync won't add new tables to an existing database.
        // Manually create the Transactions table if it doesn't exist.
        await context.Database.ExecuteSqlRawAsync(@"
            CREATE TABLE IF NOT EXISTS ""Transactions"" (
                ""Id"" TEXT NOT NULL PRIMARY KEY,
                ""UserId"" TEXT NOT NULL,
                ""OrderId"" TEXT NOT NULL,
                ""PaymentId"" TEXT NOT NULL,
                ""Amount"" TEXT NOT NULL DEFAULT '0',
                ""Status"" TEXT NOT NULL DEFAULT '',
                ""CreatedAt"" TEXT NOT NULL DEFAULT '0001-01-01 00:00:00',
                FOREIGN KEY (""UserId"") REFERENCES ""Users"" (""Id"") ON DELETE RESTRICT,
                FOREIGN KEY (""OrderId"") REFERENCES ""Orders"" (""Id"") ON DELETE CASCADE
            );
        ");
        logger.LogInformation("Ensured Transactions table exists.");
        
        logger.LogInformation("Seeding data (Categories -> Products)...");
        await DataSeeder.SeedAsync(context);
        
        logger.LogInformation("Database system stabilized successfully.");
    }
    catch (Exception ex)
    {
        logger.LogCritical(ex, "FATAL ERROR during startup: {Message}", ex.Message);
        // Continue startup to allow developer access to Swagger/Health checks
    }
}

app.Run();

// Make the implicit Program class public for testing
public partial class Program { }
