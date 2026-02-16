using Microsoft.AspNetCore.Mvc;
using ProjectManagementSystem.Data;
using ProjectManagementSystem.DTO;
using ProjectManagementSystem.Models;
using Microsoft.EntityFrameworkCore;
namespace ProjectManagementSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ProjectManagerController : ControllerBase
    {
        private readonly AppDbContext _context;
        public ProjectManagerController(AppDbContext context) { _context = context; }

        // GET: api/ProjectManager/list
        [HttpGet("list")]
        public async Task<ActionResult<IEnumerable<ProjectViewDTO>>> GetProjectsWithLeads()
        {
            var projects = await _context.Projects
                .Select(p => new ProjectViewDTO
                {
                    Id = p.Id,
                    ProjectName = p.ProjectName,
                    Description = p.Description,
                    Status = p.Status,
                    // The Smart Join: Finds the user assigned to this project with Role 3 (Team Lead)
                    TeamLeadName = _context.Users
                        .Where(u => u.ProjectId == p.Id && u.RoleId == 3)
                        .Select(u => u.FullName)
                        .FirstOrDefault() ?? "Not Assigned"
                }).ToListAsync();

            return Ok(projects);
        }
        [HttpPost("unassign/{userId}")]
        public async Task<IActionResult> UnassignUser(int userId)
        {
            // 1. Find the user
            var user = await _context.Users.FindAsync(userId);

            if (user == null)
            {
                return NotFound(new { message = "User not found" });
            }

            // 2. Clear the ProjectId to make them "Available" again
            user.ProjectId = null;

            // 3. Save changes
            await _context.SaveChangesAsync();

            return Ok(new { message = "User unassigned successfully" });
        }

        [HttpPatch("update-status/{id}")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] string newStatus)
        {
            var project = await _context.Projects.FindAsync(id);
            if (project == null) return NotFound();

            project.Status = newStatus;
            await _context.SaveChangesAsync();
            return Ok();
        }

        [HttpPost("create")]
        public async Task<IActionResult> CreateProject(Project project)
        {
            project.Status = "Planning";
            _context.Projects.Add(project);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Project created successfully" });
        }
    }
}
