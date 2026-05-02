using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace KanbanApp.Domain.Models;

/// <summary>
/// Board with tasks
/// </summary>
public class Board
{
    public int Id { get; set; }

    [MaxLength(20)]
    public required string Title { get; set; }
    public required string UserId { get; set; }

    public List<KanbanTask>? Tasks { get; set; }
    public User? User { get; set; }
}
