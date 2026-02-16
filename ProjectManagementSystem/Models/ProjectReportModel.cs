namespace ProjectManagementSystem.Models;
    public class ProjectReportModel
{
    public string ProjectName { get; set; } = string.Empty;
    public string TaskName { get; set; } = string.Empty;
    public string DueDate { get; set; } = string.Empty;
    // NEW: To show who is working on the project
    public string TeamMembers { get; set; } = string.Empty;
}