using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Testing;

namespace TaskTracker.Api.Tests;

public sealed class TaskEndpointsTests : IDisposable
{
    private readonly string _databasePath = Path.Combine(
        Path.GetTempPath(),
        $"task-tracker-api-{Guid.NewGuid():N}.db");
    private readonly WebApplicationFactory<Program> _factory;
    private readonly HttpClient _client;

    public TaskEndpointsTests()
    {
        var connectionString = $"Data Source={_databasePath};Pooling=False";

        _factory = new WebApplicationFactory<Program>()
            .WithWebHostBuilder(builder =>
            {
                builder.UseEnvironment("Testing");
                builder.UseSetting("ConnectionStrings:TaskTracker", connectionString);
            });

        _client = _factory.CreateClient();
    }

    [Fact]
    public async Task ListTasks_ReturnsSeededTasksInTaskIdOrder()
    {
        using var response = await _client.GetAsync("/api/tasks");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var tasks = await response.Content.ReadFromJsonAsync<List<TaskResponse>>();

        Assert.NotNull(tasks);
        Assert.Equal(new[] { 1, 2, 3 }, tasks.Select(task => task.TaskId));
        Assert.Equal(
            new[]
            {
                "Prepare kickoff agenda",
                "Review screen designs",
                "Set up local SQLite database",
            },
            tasks.Select(task => task.Title));
        Assert.Equal(
            new[] { "Pending", "InProgress", "Completed" },
            tasks.Select(task => task.Status));
    }

    [Fact]
    public async Task GetTask_ReturnsTaskById()
    {
        using var response = await _client.GetAsync("/api/tasks/2");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var task = await response.Content.ReadFromJsonAsync<TaskResponse>();

        Assert.NotNull(task);
        Assert.Equal(2, task.TaskId);
        Assert.Equal("Review screen designs", task.Title);
        Assert.Equal("InProgress", task.Status);
    }

    [Fact]
    public async Task GetUnknownTask_ReturnsProblemDetailsNotFound()
    {
        using var response = await _client.GetAsync("/api/tasks/999");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal(
            "application/problem+json",
            response.Content.Headers.ContentType?.MediaType);

        var problem = await response.Content.ReadFromJsonAsync<ProblemDetails>();
        Assert.NotNull(problem);
        Assert.Equal(StatusCodes.Status404NotFound, problem.Status);
        Assert.Equal("Task not found", problem.Title);
    }

    [Fact]
    public async Task UpdateTask_ValidRequestReturnsUpdatedTask()
    {
        using var response = await _client.PutAsync(
            "/api/tasks/1",
            JsonContent.Create(new
            {
                title = " Updated task ",
                description = "Updated description",
                status = "Completed",
                dueDate = (string?)null,
            }));

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var task = await response.Content.ReadFromJsonAsync<TaskResponse>();
        Assert.NotNull(task);
        Assert.Equal(1, task.TaskId);
        Assert.Equal("Updated task", task.Title);
        Assert.Equal("Updated description", task.Description);
        Assert.Equal("Completed", task.Status);
        Assert.Null(task.DueDate);
    }

    [Fact]
    public async Task UpdateTask_UnknownIdReturnsProblemDetailsNotFound()
    {
        using var response = await _client.PutAsync(
            "/api/tasks/999",
            JsonContent.Create(new
            {
                title = "Missing task",
                description = (string?)null,
                status = "Pending",
                dueDate = (string?)null,
            }));

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal(
            "application/problem+json",
            response.Content.Headers.ContentType?.MediaType);
    }

    [Fact]
    public async Task CreateTask_ValidTitleReturnsCreatedTaskWithPendingStatus()
    {
        using var response = await _client.PostAsync(
            "/api/tasks",
            JsonContent.Create(new { title = "New task" }));

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        Assert.NotNull(response.Headers.Location);
        Assert.EndsWith("/api/tasks/4", response.Headers.Location.ToString());

        var task = await response.Content.ReadFromJsonAsync<TaskResponse>();
        Assert.NotNull(task);
        Assert.Equal(4, task.TaskId);
        Assert.Equal("New task", task.Title);
        Assert.Equal("Pending", task.Status);
    }

    [Fact]
    public async Task DeleteTask_RemovesTaskAndReturnsNoContent()
    {
        using var response = await _client.DeleteAsync("/api/tasks/1");

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);

        using var getResponse = await _client.GetAsync("/api/tasks/1");
        Assert.Equal(HttpStatusCode.NotFound, getResponse.StatusCode);
    }

    [Fact]
    public async Task DeleteTask_UnknownIdReturnsProblemDetailsNotFound()
    {
        using var response = await _client.DeleteAsync("/api/tasks/999");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal(
            "application/problem+json",
            response.Content.Headers.ContentType?.MediaType);
    }

    public void Dispose()
    {
        _client.Dispose();
        _factory.Dispose();

        foreach (var suffix in new[] { string.Empty, "-shm", "-wal" })
        {
            var filePath = _databasePath + suffix;
            if (File.Exists(filePath))
            {
                File.Delete(filePath);
            }
        }
    }

    private sealed record TaskResponse(
        int TaskId,
        string Title,
        string? Description,
        string Status,
        DateOnly? DueDate);
}
