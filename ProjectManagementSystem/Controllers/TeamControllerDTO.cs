using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using ProjectManagementSystem.Data;
using ProjectManagementSystem.DTO;
using ProjectManagementSystem.DTOs;
using ProjectManagementSystem.Models;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace ProjectManagementSystem.Controllers;

[Route("api/[controller]")]
[ApiController]
public class TeamController : ControllerBase
{
    private readonly AppDbContext _context;

    public TeamController(AppDbContext context)
    {
        _context = context;
    }

    // 1. Find Users who don't have a project yet (Role 3 = Lead, 4 = Engineer)
    [HttpGet("available-staff")]
    public async Task<IActionResult> GetAvailable()
    {
        var staff = await _context.Users
            .Where(u => u.ProjectId == null && (u.RoleId == 3 || u.RoleId == 4))
            .Select(u => new { u.Id, u.FullName, u.RoleId })
            .ToListAsync();
        return Ok(staff);
    }

    // 2. Assign a User to a Project
    [HttpPost("assign")]
    public async Task<IActionResult> AssignToProject([FromBody] AssignTeamDTO data)
    {
        var user = await _context.Users.FindAsync(data.UserId);
        var project = await _context.Projects.FindAsync(data.ProjectId);

        if (user == null || project == null)
            return BadRequest("User or Project does not exist.");

        user.ProjectId = data.ProjectId; // This links them in SQL
        await _context.SaveChangesAsync();

        return Ok(new { message = $"{user.FullName} assigned to {project.ProjectName}" });
    }
}