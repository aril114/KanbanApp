using Microsoft.AspNetCore.Identity;
using System;
using System.Collections.Generic;
using System.Text;

namespace KanbanApp.Domain.Models;

public class User : IdentityUser
{
    public List<Board>? Boards { get; set; }
}
