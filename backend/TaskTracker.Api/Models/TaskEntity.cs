namespace TaskTracker.Api.Models;

public sealed class TaskEntity
{
    public int TaskId { get; set; }

    public string Title { get; set; } = string.Empty;

    public string? Description { get; set; }

    public TaskStatus Status { get; set; } = TaskStatus.Pending;

    public DateOnly? DueDate { get; set; }
}
