using KanbanApp.Domain.Models;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace KanbanApp.Domain;

public class AppDbContext : IdentityDbContext<User>
{
    public DbSet<KanbanTask> Tasks { get; } = null!;
    public DbSet<Board> Boards { get; } = null!;

    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }
}
