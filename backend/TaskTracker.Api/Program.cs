using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Validation;
using System.Text.Json.Serialization;
using TaskTracker.Api.Data;
using TaskTracker.Api.Endpoints;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddValidation();
builder.Services.AddProblemDetails();
builder.Services.ConfigureHttpJsonOptions(options =>
    options.SerializerOptions.Converters.Add(new JsonStringEnumConverter()));

var connectionString = builder.Configuration.GetConnectionString("TaskTracker")
    ?? throw new InvalidOperationException(
        "Connection string 'TaskTracker' is not configured.");

builder.Services.AddDbContext<TaskDbContext>(options =>
    options.UseSqlite(connectionString));

if (builder.Environment.IsDevelopment())
{
    var frontendOrigins =
        builder.Configuration.GetSection("Cors:FrontendOrigins").Get<string[]>() ?? [];

    builder.Services.AddCors(options =>
        options.AddPolicy("Vite", policy =>
            policy
                .WithOrigins(frontendOrigins)
                .AllowAnyHeader()
                .AllowAnyMethod()));
}

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();

using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<TaskDbContext>();
    dbContext.Database.Migrate();
}

if (app.Environment.IsDevelopment())
{
    app.UseCors("Vite");
}

app.MapTaskEndpoints();

app.Run();

public partial class Program { }
