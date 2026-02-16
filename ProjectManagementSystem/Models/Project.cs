using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema; // Needed for [ForeignKey]

namespace ProjectManagementSystem.Models;

public class Project
{
    public int Id { get; set; }

    [Required]
    public string ProjectName { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    [Required]
    public DateTime StartDate { get; set; }

    [Required]
    public DateTime EndDate { get; set; }

    public string Status { get; set; } = "Active";

    public int? TeamLeadId { get; set; }

    // Navigation property for the Team Lead (Manager/TL user)
    [ForeignKey("TeamLeadId")]
    public virtual User? TeamLead { get; set; }

    // Navigation property for the Engineers assigned to this project
    public virtual ICollection<User> Engineers { get; set; } = new List<User>();
}