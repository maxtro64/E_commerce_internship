using System.Text.Json;
using ElectroMart.API.Helpers;

namespace ElectroMart.API.Middleware;

/// <summary>
/// Response wrapping middleware to standardize API responses
/// </summary>
public class ResponseWrappingMiddleware
{
    private readonly RequestDelegate _next;

    public ResponseWrappingMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        // Skip wrapping for non-success responses (handled by exception middleware)
        // or if it's already an error status code
        if (context.Response.StatusCode >= 400)
        {
            await _next(context);
            return;
        }

        var originalBodyStream = context.Response.Body;
        using var memoryStream = new MemoryStream();

        try
        {
            context.Response.Body = memoryStream;
            await _next(context);

            // If response already started or status indicates failure, don't wrap here
            if (context.Response.HasStarted || context.Response.StatusCode >= 400)
            {
                memoryStream.Seek(0, SeekOrigin.Begin);
                await memoryStream.CopyToAsync(originalBodyStream);
                return;
            }

            // Only wrap if it's a JSON response
            var contentType = context.Response.ContentType ?? "";
            if (contentType.Contains("application/json"))
            {
                memoryStream.Seek(0, SeekOrigin.Begin);
                using var reader = new StreamReader(memoryStream);
                var responseBody = await reader.ReadToEndAsync();

                if (string.IsNullOrWhiteSpace(responseBody))
                {
                    var wrappedResponse = ApiResponse.SuccessResponse(null, "Operation completed successfully");
                    await WriteWrappedResponse(context, originalBodyStream, wrappedResponse);
                }
                else
                {
                    try
                    {
                        using var jsonDoc = JsonDocument.Parse(responseBody);
                        
                        // Check if it's already wrapped
                        bool isAlreadyWrapped = jsonDoc.RootElement.ValueKind == JsonValueKind.Object &&
                                                jsonDoc.RootElement.TryGetProperty("success", out _) &&
                                                jsonDoc.RootElement.TryGetProperty("message", out _);

                        if (isAlreadyWrapped)
                        {
                            memoryStream.Seek(0, SeekOrigin.Begin);
                            await memoryStream.CopyToAsync(originalBodyStream);
                        }
                        else
                        {
                            var wrappedResponse = ApiResponse.SuccessResponse(jsonDoc.RootElement, "Operation completed successfully");
                            await WriteWrappedResponse(context, originalBodyStream, wrappedResponse);
                        }
                    }
                    catch (JsonException)
                    {
                        memoryStream.Seek(0, SeekOrigin.Begin);
                        await memoryStream.CopyToAsync(originalBodyStream);
                    }
                }
            }
            else
            {
                memoryStream.Seek(0, SeekOrigin.Begin);
                await memoryStream.CopyToAsync(originalBodyStream);
            }
        }
        finally
        {
            context.Response.Body = originalBodyStream;
        }
    }

    private static async Task WriteWrappedResponse(HttpContext context, Stream originalStream, ApiResponse wrappedResponse)
    {
        var jsonResponse = JsonSerializer.Serialize(wrappedResponse, new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
            WriteIndented = false
        });

        var bytes = System.Text.Encoding.UTF8.GetBytes(jsonResponse);
        context.Response.ContentLength = bytes.Length;
        await originalStream.WriteAsync(bytes, 0, bytes.Length);
    }
}

/// <summary>
/// Extension method to add the response wrapping middleware
/// </summary>
public static class ResponseWrappingMiddlewareExtensions
{
    public static IApplicationBuilder UseResponseWrapping(this IApplicationBuilder builder)
    {
        return builder.UseMiddleware<ResponseWrappingMiddleware>();
    }
}
