using KanbanApp.Domain;
using KanbanApp.Domain.Models;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel;
using System.Security.Claims;
using static KanbanApp.WebAPI.APIs.TasksAPI;

namespace KanbanApp.WebAPI.APIs;

public static class BoardsAPI
{
    public static IEndpointRouteBuilder MapBoardsAPI(this IEndpointRouteBuilder app)
    {
        var api = app.MapGroup("/api/boards");

        api.RequireAuthorization();

        api.MapGet("myBoards", GetCurrentUserBoards)
            .WithName(nameof(GetCurrentUserBoards))
            .WithSummary("Get current user's boards");

        api.MapPost("", CreateBoard)
            .WithName(nameof(CreateBoard))
            .WithSummary("Create board");

        api.MapPut("{id:int}", UpdateBoard)
            .WithName(nameof(UpdateBoard))
            .WithSummary("Update board");

        api.MapDelete("{id:int}", DeleteBoard)
            .WithName(nameof(DeleteBoard))
            .WithSummary("Delete board");

        return app;
    }

    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest, "application/problem+json")]
    public static async Task<Ok<List<BoardFull>>> GetCurrentUserBoards(
        AppDbContext context,
        ClaimsPrincipal claims,
        CancellationToken cancellationToken)
    {
        string userId = claims.FindFirstValue(ClaimTypes.NameIdentifier) ?? throw new Exception();

        var userBoards = await context.Boards.Where(b => b.UserId == userId)
            .Include(b => b.Tasks)
            .Select(b => BoardFull.FromDomain(b))
            .ToListAsync(cancellationToken);

        return TypedResults.Ok(userBoards);
    }

    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest, "application/problem+json")]
    public static async Task<Ok<BoardFull>> CreateBoard(
        BoardCreateRequest request,
        AppDbContext context,
        ClaimsPrincipal claims,
        CancellationToken cancellationToken)
    {
        string userId = claims.FindFirstValue(ClaimTypes.NameIdentifier) ?? throw new Exception();

        var newBoard = new Board
        {
            Title = request.Title,
            UserId = userId,
        };

        context.Boards.Add(newBoard);

        await context.SaveChangesAsync(cancellationToken);

        return TypedResults.Ok(BoardFull.FromDomain(newBoard));
    }

    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest, "application/problem+json")]
    public static async Task<Ok<BoardFull>> UpdateBoard(
        [Description("The ID of the board to update")] int id,
        BoardFull request,
        AppDbContext context,
        ClaimsPrincipal claims,
        CancellationToken cancellationToken)
    {
        string userId = claims.FindFirstValue(ClaimTypes.NameIdentifier) ?? throw new Exception();

        var board = await context.Boards
            .Include(b => b.Tasks)
            .SingleAsync(b => b.UserId == userId && b.Id == id, cancellationToken);

        board.Title = request.Title;

        await context.SaveChangesAsync(cancellationToken);

        return TypedResults.Ok(BoardFull.FromDomain(board));
    }

    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest, "application/problem+json")]
    public static async Task<Ok> DeleteBoard(
        [Description("The ID of the board to delete")] int id,
        AppDbContext context,
        ClaimsPrincipal claims,
        CancellationToken cancellationToken)
    {
        string userId = claims.FindFirstValue(ClaimTypes.NameIdentifier) ?? throw new Exception();

        var board = await context.Boards
            .Include(b => b.Tasks)
            .SingleAsync(b => b.UserId == userId && b.Id == id, cancellationToken);

        context.Boards.Remove(board);

        await context.SaveChangesAsync(cancellationToken);

        return TypedResults.Ok();
    }


    public record BoardCreateRequest(string Title);

    public record BoardFull(int Id, string Title, List<KanbanTaskFull> Tasks)
    {
        public static BoardFull FromDomain(Board domainModel)
        {
            return new BoardFull(domainModel.Id, domainModel.Title, domainModel.Tasks?.Select(t => new KanbanTaskFull(t.Id, t.BoardId, t.Title, t.DeadlineAt)).ToList() ?? []);
        }
    }
}
