using System.ComponentModel.DataAnnotations;
using System.Globalization;

namespace TaskTracker.Api.Models;

public sealed record CreateTaskRequest
{
    [Required]
    [StringLength(150, MinimumLength = 1)]
    public string Title { get; init; } = string.Empty;

    [StringLength(500)]
    public string? Description { get; init; }

    [AllowedTaskStatus]
    public string? Status { get; init; }

    [IsoDateOnly]
    public string? DueDate { get; init; }
}

public sealed record UpdateTaskRequest
{
    [Required]
    [StringLength(150, MinimumLength = 1)]
    public string Title { get; init; } = string.Empty;

    [StringLength(500)]
    public required string? Description { get; init; }

    [Required]
    [AllowedTaskStatus]
    public string Status { get; init; } = string.Empty;

    [IsoDateOnly]
    public required string? DueDate { get; init; }
}

[AttributeUsage(AttributeTargets.Property | AttributeTargets.Field | AttributeTargets.Parameter)]
public sealed class IsoDateOnlyAttribute : ValidationAttribute
{
    public IsoDateOnlyAttribute()
        : base("Due date must be a valid calendar date in yyyy-MM-dd format.")
    {
    }

    public override bool IsValid(object? value) =>
        value is null ||
        value is string date && DateOnly.TryParseExact(
            date,
            "yyyy-MM-dd",
            CultureInfo.InvariantCulture,
            DateTimeStyles.None,
            out _);
}

[AttributeUsage(AttributeTargets.Property | AttributeTargets.Field | AttributeTargets.Parameter)]
public sealed class AllowedTaskStatusAttribute : ValidationAttribute
{
    private static readonly HashSet<string> AllowedStatuses =
        new(Enum.GetNames<TaskStatus>(), StringComparer.Ordinal);

    public AllowedTaskStatusAttribute()
        : base("Status must be Pending, InProgress, or Completed.")
    {
    }

    public override bool IsValid(object? value) =>
        value is null || value is string status && AllowedStatuses.Contains(status);
}
