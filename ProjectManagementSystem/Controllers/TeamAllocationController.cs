using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjectManagementSystem.Data;
using ProjectManagementSystem.Models;
using ProjectManagementSystem.DTOs;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authorization;

namespace ProjectManagementSystem.Controllers;

[Route("api/[controller]")]
[ApiController]
public class TeamAllocationController : ControllerBase
{
    private readonly AppDbContext _context;
    public TeamAllocationController(AppDbContext context) { _context = context; }

    // GET: api/TeamAllocation/available/{roleId}
    [HttpGet("available/{roleId}")]
    public async Task<IActionResult> GetAvailableStaff(int roleId)
    {
        // Only returns users of a specific role who HAVE NO PROJECT assigned
        var staff = await _context.Users
            .Where(u => u.RoleId == roleId && u.ProjectId == null)
            .Select(u => new { u.Id, u.FullName })
            .ToListAsync();
        return Ok(staff);
    }

    // POST: api/TeamAllocation/assign
    [HttpPost("assign")]
    public async Task<IActionResult> AssignToProject([FromBody] AssignRequest request)
    {
        var user = await _context.Users.FindAsync(request.UserId);
        if (user == null) return NotFound();

        user.ProjectId = request.ProjectId; // Once updated, they won't appear in 'available' list
        await _context.SaveChangesAsync();
        return Ok();
    }

    // GET: api/TeamAllocation/current-team/{projectId}
    [HttpGet("current-team/{projectId}")]
    public async Task<IActionResult> GetCurrentTeam(int projectId)
    {
        var team = await _context.Users
            .Where(u => u.ProjectId == projectId)
            .Select(u => new {
                u.Id,
                u.FullName,
                Role = u.RoleId == 3 ? "Lead" : "Engineer"
            })
            .ToListAsync();
        return Ok(team);
    }
    [HttpPost("unassign/{userId}")]
    public async Task<IActionResult> UnassignUser(int userId)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null) return NotFound();

        user.ProjectId = null; // This makes them reappear in the "Available" lists!
        await _context.SaveChangesAsync();
        return Ok();
    }
}

public class AssignRequest
{
    public int UserId { get; set; }
    public int ProjectId { get; set; }
}
