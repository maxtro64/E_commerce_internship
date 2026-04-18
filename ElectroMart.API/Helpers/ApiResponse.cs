using System.Text.Json.Serialization;

namespace ElectroMart.API.Helpers;

/// <summary>
/// Standard API response wrapper
/// </summary>
public class ApiResponse
{
    [JsonPropertyName("success")]
    public bool Success { get; set; }

    [JsonPropertyName("message")]
    public string Message { get; set; } = string.Empty;

    [JsonPropertyName("data")]
    public object? Data { get; set; }

    public ApiResponse(bool success, string message, object? data = null)
    {
        Success = success;
        Message = message;
        Data = data;
    }

    public static ApiResponse SuccessResponse(object? data = null, string message = "Operation completed successfully")
    {
        return new ApiResponse(true, message, data);
    }

    public static ApiResponse SuccessResponse(string message)
    {
        return new ApiResponse(true, message, null);
    }

    public static ApiResponse ErrorResponse(string message, object? data = null)
    {
        return new ApiResponse(false, message, data);
    }
}

/// <summary>
/// Paginated API response wrapper
/// </summary>
/// <typeparam name="T">Type of data items</typeparam>
public class PaginatedApiResponse<T>
{
    [JsonPropertyName("success")]
    public bool Success { get; set; }

    [JsonPropertyName("message")]
    public string Message { get; set; } = string.Empty;

    [JsonPropertyName("data")]
    public T? Data { get; set; }

    [JsonPropertyName("pageNumber")]
    public int PageNumber { get; set; }

    [JsonPropertyName("pageSize")]
    public int PageSize { get; set; }

    [JsonPropertyName("totalCount")]
    public int TotalCount { get; set; }

    [JsonPropertyName("totalPages")]
    public int TotalPages { get; set; }

    public PaginatedApiResponse(bool success, string message, T? data, int pageNumber, int pageSize, int totalCount)
    {
        Success = success;
        Message = message;
        Data = data;
        PageNumber = pageNumber;
        PageSize = pageSize;
        TotalCount = totalCount;
        TotalPages = (int)Math.Ceiling((double)totalCount / pageSize);
    }

    public static PaginatedApiResponse<T> SuccessResponse(T data, string message, int pageNumber, int pageSize, int totalCount)
    {
        return new PaginatedApiResponse<T>(true, message, data, pageNumber, pageSize, totalCount);
    }
}
