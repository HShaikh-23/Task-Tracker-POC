using Microsoft.EntityFrameworkCore;
using System.Globalization;
using TaskTracker.Api.Data;
using TaskTracker.Api.Models;
using TaskStatus = TaskTracker.Api.Models.TaskStatus;

namespace TaskTracker.Api.Endpoints;

public static class TaskEndpoints
{
    public static IEndpointRouteBuilder MapTaskEndpoints(this IEndpointRouteBuilder app)
    {
        var tasks = app.MapGroup("/api/tasks");

        tasks.MapGet("", GetTasks)
            .WithName("listTasks")
            .Produces<IReadOnlyList<TaskEntity>>(StatusCodes.Status200OK);

        tasks.MapGet("/{taskId:int}", GetTask)
            .WithName("getTask")
            .Produces<TaskEntity>(StatusCodes.Status200OK)
            .ProducesProblem(StatusCodes.Status404NotFound);

        tasks.MapPost("", CreateTask)
            .Produces<TaskEntity>(StatusCodes.Status201Created)
            .ProducesValidationProblem(StatusCodes.Status400BadRequest)
            .ProducesProblem(StatusCodes.Status500InternalServerError);
        tasks.MapPut("/{taskId:int}", UpdateTask)
            .Produces<TaskEntity>(StatusCodes.Status200OK)
            .ProducesValidationProblem(StatusCodes.Status400BadRequest)
            .ProducesProblem(StatusCodes.Status404NotFound)
            .ProducesProblem(StatusCodes.Status500InternalServerError);
        tasks.MapDelete("/{taskId:int}", DeleteTask)
            .Produces(StatusCodes.Status204NoContent)
            .ProducesProblem(StatusCodes.Status404NotFound)
            .ProducesProblem(StatusCodes.Status500InternalServerError);

        return app;
    }

    private static async Task<IResult> GetTasks(
        TaskDbContext dbContext,
        CancellationToken cancellationToken)
    {
        var tasks = await dbContext.Tasks
            .AsNoTracking()
            .OrderBy(task => task.TaskId)
            .ToListAsync(cancellationToken);

        return Results.Ok(tasks);
    }

    private static async Task<IResult> CreateTask(
        CreateTaskRequest request,
        TaskDbContext dbContext,
        CancellationToken cancellationToken)
    {
        var task = new TaskEntity
        {
            Title = request.Title.Trim(),
            Description = request.Description,
            Status = ParseStatus(request.Status),
            DueDate = ParseDueDate(request.DueDate),
        };

        dbContext.Tasks.Add(task);
        await dbContext.SaveChangesAsync(cancellationToken);

        return Results.Created($"/api/tasks/{task.TaskId}", task);
    }

    private static async Task<IResult> GetTask(
        int taskId,
        TaskDbContext dbContext,
        CancellationToken cancellationToken)
    {
        var task = await dbContext.Tasks
            .AsNoTracking()
            .SingleOrDefaultAsync(entity => entity.TaskId == taskId, cancellationToken);

        return task is null
            ? TaskNotFound(taskId)
            : Results.Ok(task);
    }

    private static async Task<IResult> UpdateTask(
        int taskId,
        UpdateTaskRequest request,
        TaskDbContext dbContext,
        CancellationToken cancellationToken)
    {
        var task = await dbContext.Tasks
            .SingleOrDefaultAsync(entity => entity.TaskId == taskId, cancellationToken);

        if (task is null)
        {
            return TaskNotFound(taskId);
        }

        task.Title = request.Title.Trim();
        task.Description = request.Description;
        task.Status = ParseStatus(request.Status);
        task.DueDate = ParseDueDate(request.DueDate);

        await dbContext.SaveChangesAsync(cancellationToken);

        return Results.Ok(task);
    }

    private static async Task<IResult> DeleteTask(
        int taskId,
        TaskDbContext dbContext,
        CancellationToken cancellationToken)
    {
        var task = await dbContext.Tasks
            .SingleOrDefaultAsync(entity => entity.TaskId == taskId, cancellationToken);

        if (task is null)
        {
            return TaskNotFound(taskId);
        }

        dbContext.Tasks.Remove(task);
        await dbContext.SaveChangesAsync(cancellationToken);

        return Results.NoContent();
    }

    private static IResult TaskNotFound(int taskId) =>
        Results.Problem(
            title: "Task not found",
            detail: $"Task {taskId} was not found.",
            statusCode: StatusCodes.Status404NotFound);

    private static DateOnly? ParseDueDate(string? dueDate) =>
        dueDate is null
            ? null
            : DateOnly.ParseExact(
                dueDate,
                "yyyy-MM-dd",
                CultureInfo.InvariantCulture,
                DateTimeStyles.None);

    private static TaskStatus ParseStatus(string? status)
    {
        if (status is null)
        {
            return TaskStatus.Pending;
        }

        if (Enum.TryParse<TaskStatus>(status, ignoreCase: false, out var parsedStatus) &&
            Enum.IsDefined(parsedStatus))
        {
            return parsedStatus;
        }

        throw new InvalidOperationException("Validated Task status could not be parsed.");
    }
}
