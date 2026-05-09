using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace KanbanApp.Domain.Models;

/// <summary>
/// A task
/// </summary>
public class KanbanTask
{
    public int Id { get; set; }

    public required string Title { get; set; }
    public DateTimeOffset? DeadlineAt { get; set; }
    public required int BoardId { get; set; }
    public required string UserId { get; set; }

    public Board? Board { get; set; }
    public User? User { get; set; }
}
