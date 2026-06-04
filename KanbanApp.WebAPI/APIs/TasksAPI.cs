using KanbanApp.Domain;
using KanbanApp.Domain.Models;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace KanbanApp.WebAPI.APIs;

public static class TasksAPI
{
    public static IEndpointRouteBuilder MapTasksAPI(this IEndpointRouteBuilder app)
    {
        var api = app.MapGroup("/api/tasks");

        api.RequireAuthorization();

        api.MapPost("", CreateTask)
            .WithName(nameof(CreateTask))
            .WithSummary("Create task");

        api.MapPut("{id:int}", UpdateTask)
            .WithName(nameof(UpdateTask))
            .WithSummary("Update task");

        api.MapDelete("{id:int}", DeleteTask)
            .WithName(nameof(DeleteTask))
            .WithSummary("Delete task");

        return app;
    }

    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest, "application/problem+json")]
    public static async Task<Ok<KanbanTaskFull>> CreateTask(
        KanbanTaskCreateRequest request,
        AppDbContext context,
        ClaimsPrincipal claims,
        CancellationToken cancellationToken)
    {
        var userId = claims.FindFirstValue(ClaimTypes.NameIdentifier) ?? throw new Exception();

        if (!await context.Boards.AnyAsync(b => b.Id == request.BoardId && b.UserId == userId, cancellationToken))
            throw new Exception();

        var newTask = new KanbanTask
        {
            BoardId = request.BoardId,
            UserId = userId,
            Title = request.Title,
            DeadlineAt = request.DeadLineAt
        };

        context.Tasks.Add(newTask);

        await context.SaveChangesAsync(cancellationToken);

        return TypedResults.Ok(KanbanTaskFull.FromDomain(newTask));
    }

    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest, "application/problem+json")]
    public static async Task<Ok<KanbanTaskFull>> UpdateTask(
        int id,
        KanbanTaskFull request,
        AppDbContext context,
        ClaimsPrincipal claims,
        CancellationToken cancellationToken)
    {
        var userId = claims.FindFirstValue(ClaimTypes.NameIdentifier) ?? throw new Exception();

        if (!await context.Boards.AnyAsync(b => b.Id == request.BoardId && b.UserId == userId, cancellationToken))
            throw new Exception();

        var task = await context.Tasks.SingleAsync(t => t.Id == id && t.UserId == userId, cancellationToken);

        task.Title = request.Title;
        task.DeadlineAt = request.DeadLineAt;
        task.BoardId = request.BoardId;

        await context.SaveChangesAsync(cancellationToken);

        return TypedResults.Ok(KanbanTaskFull.FromDomain(task));
    }


    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest, "application/problem+json")]
    public static async Task<Ok> DeleteTask(
        int id,
        AppDbContext context,
        ClaimsPrincipal claims,
        CancellationToken cancellationToken)
    {
        var userId = claims.FindFirstValue(ClaimTypes.NameIdentifier) ?? throw new Exception();

        var task = await context.Tasks
            .SingleAsync(b => b.UserId == userId && b.Id == id, cancellationToken);

        context.Tasks.Remove(task);

        await context.SaveChangesAsync(cancellationToken);

        return TypedResults.Ok();
    }

    public record KanbanTaskCreateRequest(int BoardId, string Title, DateTimeOffset? DeadLineAt);

    public record KanbanTaskFull(int Id, int BoardId, string Title, DateTimeOffset? DeadLineAt)
    {
        public static KanbanTaskFull FromDomain(KanbanTask domainTask)
            => new(domainTask.Id, domainTask.BoardId, domainTask.Title, domainTask.DeadlineAt);
    }
}
