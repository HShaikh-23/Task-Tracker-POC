using Microsoft.EntityFrameworkCore;
using TaskTracker.Api.Data;
using TaskTracker.Api.Models;
using TaskStatus = TaskTracker.Api.Models.TaskStatus;

namespace TaskTracker.Api.Tests;

public sealed class TaskSeedMigrationTests
{
    [Fact]
    public async Task InitialMigrationSeedsThreeTasks_AndDoesNotReseedAfterDeletion()
    {
        var databasePath = Path.Combine(
            Path.GetTempPath(),
            $"task-tracker-{Guid.NewGuid():N}.db");
        var options = new DbContextOptionsBuilder<TaskDbContext>()
            .UseSqlite($"Data Source={databasePath};Pooling=False")
            .Options;

        try
        {
            await using (var context = new TaskDbContext(options))
            {
                await context.Database.MigrateAsync();

                var tasks = await context.Tasks.AsNoTracking().ToListAsync();
                Assert.Equal(3, tasks.Count);
                Assert.Equal(3, tasks.Select(task => task.Title).Distinct().Count());

                var statuses = tasks.Select(task => task.Status).ToHashSet();
                Assert.Contains(TaskStatus.Pending, statuses);
                Assert.Contains(TaskStatus.InProgress, statuses);
                Assert.Contains(TaskStatus.Completed, statuses);

                context.Tasks.RemoveRange(tasks);
                await context.SaveChangesAsync();
            }

            await using (var restartedContext = new TaskDbContext(options))
            {
                await restartedContext.Database.MigrateAsync();

                Assert.Empty(await restartedContext.Tasks.ToListAsync());
            }
        }
        finally
        {
            foreach (var suffix in new[] { string.Empty, "-shm", "-wal" })
            {
                var filePath = databasePath + suffix;
                if (File.Exists(filePath))
                {
                    File.Delete(filePath);
                }
            }
        }
    }
}
