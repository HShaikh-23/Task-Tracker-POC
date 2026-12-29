using Microsoft.EntityFrameworkCore;
using TaskTracker.Api.Models;
using TaskStatus = TaskTracker.Api.Models.TaskStatus;

namespace TaskTracker.Api.Data;

public sealed class TaskDbContext(DbContextOptions<TaskDbContext> options) : DbContext(options)
{
    public DbSet<TaskEntity> Tasks => Set<TaskEntity>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        var task = modelBuilder.Entity<TaskEntity>();

        task.ToTable("Tasks");
        task.HasKey(entity => entity.TaskId);
        task.Property(entity => entity.TaskId).ValueGeneratedOnAdd();
        task.Property(entity => entity.Title).IsRequired().HasMaxLength(150);
        task.Property(entity => entity.Description).HasMaxLength(500);
        task.Property(entity => entity.Status).IsRequired().HasConversion<string>();
        task.Property(entity => entity.DueDate);

        task.HasData(
            new TaskEntity
            {
                TaskId = 1,
                Title = "Prepare kickoff agenda",
                Description = "Draft the agenda for the project kickoff meeting.",
                Status = TaskStatus.Pending,
                DueDate = new DateOnly(2026, 12, 31),
            },
            new TaskEntity
            {
                TaskId = 2,
                Title = "Review screen designs",
                Description = "Review the workbook-aligned screen design.",
                Status = TaskStatus.InProgress,
                DueDate = new DateOnly(2026, 12, 28),
            },
            new TaskEntity
            {
                TaskId = 3,
                Title = "Set up local SQLite database",
                Description = "Initialize local persistence for the Task Tracker POC.",
                Status = TaskStatus.Completed,
                DueDate = null,
            });
    }
}
