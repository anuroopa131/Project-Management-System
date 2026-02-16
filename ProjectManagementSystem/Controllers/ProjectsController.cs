using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using ProjectManagementSystem.Data;
using ProjectManagementSystem.Models;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace ProjectManagementSystem.Controllers;

[Route("api/[controller]")]
[ApiController]
public class ProjectsController : ControllerBase
{
    private readonly AppDbContext _context;

    public ProjectsController(AppDbContext context)
    {
        _context = context;
    }

    // 1. Get All (For Admin/Manager Hub)
    [HttpGet("all")]
    [Authorize(Roles = "Admin,Manager")]
    public async Task<IActionResult> GetAll()
    {
        var projects = await _context.Projects
            .Select(p => new {
                p.Id,
                p.ProjectName,
                p.Description,
                p.Status,
                p.TeamLeadId,
                TeamSize = _context.Users.Count(u => u.ProjectId == p.Id)
            })
            .ToListAsync();

        return Ok(projects);
    }

    // 2. Create Project
    [HttpPost("create")]
    [Authorize(Roles = "Admin,Manager")]
    public async Task<IActionResult> Create(Project project)
    {
        project.Status = "Planning";
        _context.Projects.Add(project);
        await _context.SaveChangesAsync();
        return Ok(new { message = "Project Created Successfully" });
    }

    // 3. Assign Lead (The "Anti-Double-Project" Version)
    [HttpPatch("assign-lead/{projectId}")]
    [Authorize(Roles = "Admin,Manager")]
    public async Task<IActionResult> AssignTeamLead(int projectId, [FromBody] int teamLeadId)
    {
        // STEP 1: Find any project currently led by this person and CLEAR it
        var previousProjects = await _context.Projects
            .Where(p => p.TeamLeadId == teamLeadId)
            .ToListAsync();

        foreach (var p in previousProjects)
        {
            p.TeamLeadId = null;
        }

        // STEP 2: Find the target project
        var newProject = await _context.Projects.FindAsync(projectId);
        if (newProject == null) return NotFound("Project not found");

        // STEP 3: Set the new lead
        newProject.TeamLeadId = teamLeadId;

        await _context.SaveChangesAsync();
        return Ok(new { message = "Team Lead updated and old assignments cleared." });
    }

    // 4. Unassign Lead (For the "Remove" button)
    [HttpPatch("unassign-lead/{projectId}")]
    [Authorize(Roles = "Admin,Manager")]
    public async Task<IActionResult> UnassignLead(int projectId)
    {
        var project = await _context.Projects.FindAsync(projectId);
        if (project == null) return NotFound("Project not found.");

        project.TeamLeadId = null;

        await _context.SaveChangesAsync();
        return Ok(new { message = "Team Lead unassigned successfully." });
    }

    // 5. Team-Lead sees their specific projects
    [HttpGet("my-led-projects")]
    [Authorize(Roles = "Team-Lead")]
    public async Task<IActionResult> GetMyLedProjects()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
        if (userIdClaim == null) return Unauthorized();

        int userId = int.Parse(userIdClaim.Value);

        var projects = await _context.Projects
            .Where(p => p.TeamLeadId == userId)
            .Select(p => new {
                p.Id,
                p.ProjectName,
                p.Description,
                p.Status,
                p.StartDate,
                p.EndDate
            })
            .ToListAsync();

        return Ok(projects);
    }

    // 6. Start Project
    [HttpPut("start/{id}")]
    [Authorize(Roles = "Admin,Manager,Team-Lead")]
    public async Task<IActionResult> StartProject(int id)
    {
        var project = await _context.Projects.FindAsync(id);
        if (project == null) return NotFound();

        project.Status = "In Progress";
        project.StartDate = DateTime.Now;
        await _context.SaveChangesAsync();
        return Ok(new { message = "Project is now In Progress" });
    }
}