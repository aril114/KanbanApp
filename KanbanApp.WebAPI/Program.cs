using KanbanApp.Domain;
using KanbanApp.Domain.Models;
using KanbanApp.WebAPI.APIs;
using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOpenApi();

builder.Services.AddDbContext<AppDbContext>(
    options => options.UseSqlite(builder.Configuration.GetConnectionString("Default")));

builder.Services.AddAuthorization();

builder.Services.AddCors();

builder.Services.AddIdentityApiEndpoints<User>()
    .AddEntityFrameworkStores<AppDbContext>();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}

app.MapIdentityApi<User>();

app.MapBoardsAPI();
app.MapTasksAPI();

app.UseCors(config =>
{
    config.AllowCredentials();
    config.AllowAnyHeader();
    config.AllowAnyMethod();
    config.WithOrigins("http://localhost:4200");
});

app.UseAuthentication();
app.UseAuthorization();

app.Run();