using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace ProjectManagementSystem.Models;

public class ProjectTask
{
    public int Id { get; set; }

    [Required]
    public string Title { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    // "To Do", "In Progress", "Review", "Done"
    public string Status { get; set; } = "To Do";

    public DateTime DueDate { get; set; }

    [Required]
    public int ProjectId { get; set; }

    // This is the link to the Engineer
    [Required]
    public int AssignedUserId { get; set; }

    // The Engineer's comments for the Team Lead
    public string? ProgressReport { get; set; }

    public DateTime? UpdatedAt { get; set; } = DateTime.Now;

    // --- Navigation Properties ---

    [JsonIgnore]
    public virtual Project? Project { get; set; }

    [ForeignKey("AssignedUserId")]
    public virtual User? AssignedUser { get; set; }

    // Helper property to get the name easily in the Frontend
    [NotMapped]
    public string AssignedToName => AssignedUser?.FullName ?? "Unassigned";
}