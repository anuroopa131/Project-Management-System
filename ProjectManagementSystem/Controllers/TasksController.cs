using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjectManagementSystem.Data;
using ProjectManagementSystem.DTO;
using ProjectManagementSystem.Models;
using System.Security.Claims;
using Microsoft.Reporting.NETCore; // Required for Report Generation

namespace ProjectManagementSystem.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class TasksController : ControllerBase
{
    private readonly AppDbContext _context;

    public TasksController(AppDbContext context)
    {
        _context = context;
    }

    // 1. Create/Assign a new task
    [HttpPost("assign")]
    [Authorize(Roles = "Admin,Manager,Team-Lead")]
    public async Task<IActionResult> AssignTask(ProjectTask task)
    {
        task.Status = "To Do";
        task.UpdatedAt = DateTime.Now;
        _context.Tasks.Add(task);
        await _context.SaveChangesAsync();
        return Ok(new { message = "Task assigned successfully!", taskId = task.Id });
    }

    // 2. Get tasks by project
    [HttpGet("project/{projectId}")]
    public async Task<IActionResult> GetTasksByProject(int projectId)
    {
        var tasks = await _context.Tasks
            .Include(t => t.AssignedUser)
            .Where(t => t.ProjectId == projectId)
            .Select(t => new {
                t.Id,
                t.Title,
                t.Description,
                t.Status,
                t.DueDate,
                t.ProgressReport,
                t.UpdatedAt,
                t.AssignedUserId,
                AssignedTo = t.AssignedUser != null ? t.AssignedUser.FullName : "Unassigned"
            })
            .ToListAsync();

        return Ok(tasks);
    }

    // 3. Get Project Engineers
    [HttpGet("project/{projectId}/engineers")]
    public async Task<IActionResult> GetProjectEngineers(int projectId)
    {
        var engineers = await _context.Users
            .Where(u => u.ProjectId == projectId && u.RoleId == 4)
            .Select(u => new { u.Id, u.FullName })
            .ToListAsync();
        return Ok(engineers);
    }

    // 4. Get tasks for the logged-in Engineer
    [HttpGet("my-tasks")]
    public async Task<IActionResult> GetMyTasks()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
            return Unauthorized();

        var tasks = await _context.Tasks
            .Where(t => t.AssignedUserId == userId)
            .OrderByDescending(t => t.DueDate)
            .ToListAsync();

        return Ok(tasks);
    }

    // 5. GATED STATUS UPDATE
    [HttpPatch("update-status/{taskId}")]
    [Authorize(Roles = "Admin,Team-Lead")]
    public async Task<IActionResult> UpdateTaskStatus(int taskId, [FromBody] string newStatus)
    {
        var task = await _context.Tasks.FindAsync(taskId);
        if (task == null) return NotFound();

        if (newStatus == "Done" && task.Status != "Review")
        {
            return BadRequest(new { message = "Tasks must be in 'Review' status before being marked as 'Done'." });
        }

        task.Status = newStatus;
        task.UpdatedAt = DateTime.Now;
        await _context.SaveChangesAsync();

        return Ok(new { message = "Status updated successfully", status = newStatus });
    }

    // 6. GATED PROGRESS UPDATE
    [HttpPatch("update-progress/{taskId}")]
    [Authorize(Roles = "Engineer")]
    public async Task<IActionResult> UpdateTaskProgress(int taskId, [FromBody] UpdateTaskDto request)
    {
        var task = await _context.Tasks.FindAsync(taskId);
        if (task == null) return NotFound("Task not found");

        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!int.TryParse(userIdClaim, out int userId)) return Unauthorized();

        if (task.AssignedUserId != userId)
            return Forbid();

        if (request.Status == "Done")
            return BadRequest(new { message = "Engineers cannot mark tasks as Done. Please set to 'Review' for your Team Lead." });

        task.Status = request.Status;
        task.ProgressReport = request.ProgressReport;
        task.UpdatedAt = DateTime.Now;

        await _context.SaveChangesAsync();
        return Ok(new { message = "Progress updated successfully!" });
    }

    // 7. Delete Task
    [HttpDelete("{taskId}")]
    [Authorize(Roles = "Admin,Team-Lead")]
    public async Task<IActionResult> DeleteTask(int taskId)
    {
        var task = await _context.Tasks.FindAsync(taskId);
        if (task == null) return NotFound();

        _context.Tasks.Remove(task);
        await _context.SaveChangesAsync();
        return Ok(new { message = "Task deleted" });
    }

    // 8. Get All Tasks for Activity Feed
    [HttpGet("all-tasks")]
    [Authorize(Roles = "Admin,Team-Lead")]
    public async Task<IActionResult> GetAllTasks()
    {
        var tasks = await _context.Tasks
            .Include(t => t.AssignedUser)
            .Select(t => new {
                t.Id,
                t.Title,
                t.Status,
                t.DueDate,
                t.ProjectId,
                t.ProgressReport,
                t.UpdatedAt,
                AssignedToName = t.AssignedUser != null ? t.AssignedUser.FullName : "Unassigned"
            })
            .ToListAsync();

        return Ok(tasks);
    }

    // 9. FINALIZED: Generate PDF Report with Team Details
    [HttpGet("project/{projectId}/report")]
    [Authorize(Roles = "Admin,Manager,Team-Lead")]
    public async Task<IActionResult> DownloadProjectReport(int projectId)
    {
        try
        {
            var tasksData = await _context.Tasks
                .Include(t => t.Project)
                .ThenInclude(p => p.Engineers) // Pull team details
                .Where(t => t.ProjectId == projectId)
                .Select(t => new ProjectReportModel
                {
                    ProjectName = t.Project != null ? t.Project.ProjectName : "Unknown Project",
                    TaskName = t.Title ?? "Untitled Task",
                    DueDate = t.DueDate.ToString("dd-MMM-yyyy"),
                    TeamMembers = t.Project != null && t.Project.Engineers.Any()
                        ? string.Join(", ", t.Project.Engineers.Select(e => e.FullName))
                        : "No Team Assigned"
                })
                .ToListAsync();

            if (tasksData == null || !tasksData.Any())
                return NotFound(new { message = "No tasks found for this project." });

            string reportPath = Path.Combine(Directory.GetCurrentDirectory(), "Report1.rdlc");

            if (!System.IO.File.Exists(reportPath))
                return NotFound(new { message = "Report1.rdlc missing from server root." });

            using var reportStream = System.IO.File.OpenRead(reportPath);
            var report = new LocalReport();
            report.LoadReportDefinition(reportStream);
            report.DataSources.Add(new ReportDataSource("dsTasks", tasksData));

            byte[] pdf = report.Render("PDF");
            return File(pdf, "application/pdf", $"Project_Status_Report_{projectId}.pdf");
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Report generation failed.", error = ex.Message });
        }
    }
}