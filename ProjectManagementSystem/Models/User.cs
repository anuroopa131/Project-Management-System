using System.ComponentModel.DataAnnotations.Schema;

namespace ProjectManagementSystem.Models;

public class User
{
    public int Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;

    public int RoleId { get; set; }

    [ForeignKey("RoleId")]
    public virtual Role? Role { get; set; }

    // This is the Foreign Key (the number in the database)
    public int? ProjectId { get; set; }

    // ADD THIS: This is the Navigation Property (the object in C#)
    [ForeignKey("ProjectId")]
    public virtual Project? Project { get; set; }
}