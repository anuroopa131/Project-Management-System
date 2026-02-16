namespace ProjectManagementSystem.Models;

public class TaskLog
{
    public int Id { get; set; }
    public int ProjectTaskId { get; set; }
    public string ChangeDescription { get; set; } = string.Empty; // e.g., "Status changed from To-Do to In-Progress"
    public DateTime ChangedAt { get; set; } = DateTime.Now;
    public string ChangedBy { get; set; } = string.Empty; // User's FullName
}