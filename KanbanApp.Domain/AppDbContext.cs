using KanbanApp.Domain.Models;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace KanbanApp.Domain;

public class AppDbContext : IdentityDbContext<User>
{
    public DbSet<KanbanTask> Tasks => Set<KanbanTask>();
    public DbSet<Board> Boards => Set<Board>();

    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }
}
