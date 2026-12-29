using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.EntityFrameworkCore;
using TaskTracker.Api.Data;

namespace TaskTracker.Api.Tests;

public sealed class TaskValidationTests : IDisposable
{
    private readonly string _databasePath = Path.Combine(
        Path.GetTempPath(),
        $"task-tracker-validation-{Guid.NewGuid():N}.db");
    private readonly WebApplicationFactory<Program> _factory;
    private readonly HttpClient _client;

    public TaskValidationTests()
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

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    public async Task CreateTask_BlankTitleReturnsValidationProblem(string title)
    {
        using var response = await _client.PostAsync(
            "/api/tasks",
            JsonContent.Create(new { title }));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await ReadValidationProblem(response);
        Assert.Contains(problem.Errors.Keys, IsTitleError);
    }

    [Fact]
    public async Task CreateTask_MissingTitleReturnsTitleValidationProblem()
    {
        using var response = await _client.PostAsync(
            "/api/tasks",
            JsonContent.Create(new { description = "Missing title" }));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await ReadValidationProblem(response);
        Assert.Contains(problem.Errors.Keys, IsTitleError);
    }

    [Fact]
    public async Task CreateTask_TitleLongerThan150ReturnsTitleValidationProblem()
    {
        using var response = await _client.PostAsync(
            "/api/tasks",
            JsonContent.Create(new { title = new string('x', 151) }));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await ReadValidationProblem(response);
        Assert.Contains(problem.Errors.Keys, IsTitleError);
    }

    [Fact]
    public async Task CreateTask_DescriptionLongerThan500ReturnsDescriptionValidationProblem()
    {
        using var response = await _client.PostAsync(
            "/api/tasks",
            JsonContent.Create(new
            {
                title = "Valid title",
                description = new string('x', 501),
            }));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await ReadValidationProblem(response);
        Assert.Contains(problem.Errors.Keys, IsDescriptionError);
    }

    [Fact]
    public async Task CreateTask_StatusOutsideAllowedSetReturnsStatusValidationProblem()
    {
        using var response = await _client.PostAsync(
            "/api/tasks",
            JsonContent.Create(new { title = "Invalid status", status = "Invalid" }));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await ReadValidationProblem(response);
        Assert.Contains(problem.Errors.Keys, IsStatusError);
    }

    [Fact]
    public async Task CreateTask_InvalidCalendarDateReturnsDueDateProblem()
    {
        using var response = await _client.PostAsync(
            "/api/tasks",
            JsonContent.Create(new
            {
                title = "Invalid date",
                dueDate = "2026-02-30",
            }));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await ReadValidationProblem(response);
        Assert.Contains(problem.Errors.Keys, IsDueDateError);
    }

    [Fact]
    public async Task CreateTask_NullDueDateIsAccepted()
    {
        using var response = await _client.PostAsync(
            "/api/tasks",
            JsonContent.Create(new
            {
                title = "No due date",
                description = (string?)null,
                dueDate = (string?)null,
            }));

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var task = await response.Content.ReadFromJsonAsync<TaskResponse>();
        Assert.NotNull(task);
        Assert.Null(task.DueDate);
    }

    [Fact]
    public async Task UpdateTask_InvalidStatusReturnsBadRequest()
    {
        using var response = await _client.PutAsync(
            "/api/tasks/1",
            JsonContent.Create(new
            {
                title = "Task with invalid status",
                description = (string?)null,
                status = "Invalid",
                dueDate = (string?)null,
            }));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task UpdateTask_DescriptionLongerThan500ReturnsDescriptionProblem()
    {
        using var response = await _client.PutAsync(
            "/api/tasks/1",
            JsonContent.Create(new
            {
                title = "Valid title",
                description = new string('x', 501),
                status = "Pending",
                dueDate = (string?)null,
            }));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await ReadValidationProblem(response);
        Assert.Contains(problem.Errors.Keys, IsDescriptionError);
    }

    private static async Task<ValidationProblemDetails> ReadValidationProblem(
        HttpResponseMessage response)
    {
        Assert.Equal(
            "application/problem+json",
            response.Content.Headers.ContentType?.MediaType);

        var problem = await response.Content.ReadFromJsonAsync<ValidationProblemDetails>();
        Assert.NotNull(problem);
        Assert.Equal(StatusCodes.Status400BadRequest, problem.Status);
        return problem;
    }

    private static bool IsTitleError(string key) =>
        string.Equals(key, "title", StringComparison.OrdinalIgnoreCase);

    private static bool IsDescriptionError(string key) =>
        string.Equals(key, "description", StringComparison.OrdinalIgnoreCase);

    private static bool IsStatusError(string key) =>
        string.Equals(key, "status", StringComparison.OrdinalIgnoreCase);

    private static bool IsDueDateError(string key) =>
        string.Equals(key, "dueDate", StringComparison.OrdinalIgnoreCase);

    [Fact]
    public async Task ListTasks_UnexpectedDatabaseFailureReturnsSanitizedProblemDetails()
    {
        using (var scope = _factory.Services.CreateScope())
        {
            var dbContext = scope.ServiceProvider.GetRequiredService<TaskDbContext>();
            await dbContext.Database.ExecuteSqlRawAsync("DROP TABLE Tasks");
        }

        using var response = await _client.GetAsync("/api/tasks");

        Assert.Equal(HttpStatusCode.InternalServerError, response.StatusCode);
        Assert.Equal(
            "application/problem+json",
            response.Content.Headers.ContentType?.MediaType);
        var body = await response.Content.ReadAsStringAsync();
        Assert.DoesNotContain("no such table", body, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("SQLite", body, StringComparison.OrdinalIgnoreCase);
    }

    private sealed record TaskResponse(
        int TaskId,
        string Title,
        string? Description,
        string Status,
        DateOnly? DueDate);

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
}
