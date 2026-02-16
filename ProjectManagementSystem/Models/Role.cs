namespace ProjectManagementSystem.Models;

public class Role
{
    public int Id { get; set; }

    // Change this to RoleName to fix the error
    public string Name { get; set; } = string.Empty;
}