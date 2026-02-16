namespace ProjectManagementSystem.DTO
{
    public class ProjectViewDTO
    {
        public int Id { get; set; }
        public string ProjectName { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public string TeamLeadName { get; set; } = "Not Assigned";
    }
}
