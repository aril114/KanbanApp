using KanbanApp.Domain;
using KanbanApp.Domain.Models;
using System;
using System.Collections.Generic;
using System.Text;

namespace KanbanApp.Application;

/// <summary>
/// The app's service methods that do business logic tasks with domain models
/// </summary>
public class MainService(AppDbContext dbContext)
{
    public void CreateBoard(string boardTitle, string userId)
    {
        var newBoard = new Board
        {
            UserId = userId,
            Title = boardTitle
        };

        dbContext.Boards.Add(newBoard);
    }

    public void RemoveBoard(Board board)
    {
        dbContext.Boards.Remove(board);
    }

    public void CreateTask(string taskTitle, int boardId, string userId, DateTimeOffset? deadline = null)
    {
        var newTask = new KanbanTask
        {
            BoardId = boardId,
            Title = taskTitle,
            DeadlineAt = deadline,
            UserId = userId
        };

        dbContext.Tasks.Add(newTask);
    }

    public void RemoveTask(KanbanTask task)
    {
        dbContext.Tasks.Remove(task);
    }
}
