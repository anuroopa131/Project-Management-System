using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using ProjectManagementSystem.Data;
using ProjectManagementSystem.Models;

namespace ProjectManagementSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UsersController : ControllerBase
    {
        private readonly AppDbContext _context;

        public UsersController(AppDbContext context)
        {
            _context = context;
        }

        // 1. GET ALL: Modified for RBAC Rank-Based Visibility
        [HttpGet("all")]
        [Authorize] // Must be logged in
        public async Task<IActionResult> GetUsers()
        {
            // Get the rank of the person making the request
            var currentUserRole = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;

            IQueryable<User> query = _context.Users.Include(u => u.Role);

            // Apply Rank-Based Filtering
            if (currentUserRole == "Manager")
            {
                // Managers only see Team-Leads and Engineers
                query = query.Where(u => u.Role.Name == "Team-Lead" || u.Role.Name == "Engineer");
            }
            else if (currentUserRole == "Team-Lead")
            {
                // Team Leads only see Engineers
                query = query.Where(u => u.Role.Name == "Engineer");
            }
            else if (currentUserRole == "Engineer")
            {
                // Engineers see only themselves
                var userId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value ?? "0");
                query = query.Where(u => u.Id == userId);
            }
            // Admin sees everyone (no filter)

            var users = await query
                .Select(u => new {
                    u.Id,
                    u.FullName,
                    u.Email,
                    u.PhoneNumber,
                    u.RoleId,
                    RoleName = u.Role != null ? u.Role.Name : "No Role",
                    u.IsActive,
                    u.ProjectId
                })
                .ToListAsync();

            return Ok(users);
        }

        // 2. GET ENGINEERS: Specifically for Team Building
        [HttpGet("engineers")]
        [Authorize(Roles = "Admin,Manager,Team-Lead")]
        public async Task<IActionResult> GetEngineers()
        {
            var engineers = await _context.Users
                .Include(u => u.Role)
                .Include(u => u.Project) // Correct: Include the navigation property 'Project'
                .Where(u => u.Role.Name == "Engineer")
                .Select(u => new {
                    u.Id,
                    u.FullName,
                    u.Email,
                    // Check if Project is null, then grab ProjectName from the linked table
                    ProjectName = u.Project != null ? u.Project.ProjectName : "Unassigned",
                    u.ProjectId,
                    RoleName = u.Role != null ? u.Role.Name : "Engineer"
                })
                .ToListAsync();

            return Ok(engineers);
        }

        // 3. GET BY ID: Strict Admin only
        [HttpGet("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetUserById(int id)
        {
            var user = await _context.Users
                .Include(u => u.Role)
                .FirstOrDefaultAsync(u => u.Id == id);

            if (user == null) return NotFound("User not found");

            // Note: Avoid returning full user objects to frontend if they contain passwords/secrets
            return Ok(new
            {
                user.Id,
                user.FullName,
                user.Email,
                RoleName = user.Role?.Name
            });
        }

        // 3. REGISTER: Only Admins can add new users
        [HttpPost("register")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Register(User user)
        {
            if (await _context.Users.AnyAsync(u => u.PhoneNumber == user.PhoneNumber))
                return BadRequest("Phone number already exists");

            if (await _context.Users.AnyAsync(u => u.Email == user.Email))
                return BadRequest("Email already exists");

            user.IsActive = true;
            _context.Users.Add(user);
            await _context.SaveChangesAsync();
            return Ok("User registered successfully!");
        }

        // 4. PROMOTE: Intelligent Role Ladder
        [HttpPatch("promote/{userId}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> PromoteUser(int userId)
        {
            var user = await _context.Users.Include(u => u.Role).FirstOrDefaultAsync(u => u.Id == userId);
            if (user == null) return NotFound("User not found");

            string currentRole = user.Role?.Name;
            string nextRoleName = currentRole switch
            {
                "Engineer" => "Team-Lead",
                "Team-Lead" => "Manager",
                _ => ""
            };

            if (string.IsNullOrEmpty(nextRoleName))
                return BadRequest("User cannot be promoted further.");

            var nextRole = await _context.Roles.FirstOrDefaultAsync(r => r.Name == nextRoleName);
            if (nextRole == null) return BadRequest("Target role does not exist.");

            user.RoleId = nextRole.Id;
            await _context.SaveChangesAsync();
            return Ok(new { message = $"Successfully promoted to {nextRoleName}" });
        }

        // 5. DEMOTE: Undo Promotion
        [HttpPatch("demote/{userId}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DemoteUser(int userId)
        {
            var user = await _context.Users.Include(u => u.Role).FirstOrDefaultAsync(u => u.Id == userId);
            if (user == null) return NotFound("User not found");

            string currentRole = user.Role?.Name;
            string previousRoleName = currentRole switch
            {
                "Manager" => "Team-Lead",
                "Team-Lead" => "Engineer",
                _ => ""
            };

            if (string.IsNullOrEmpty(previousRoleName))
                return BadRequest("User cannot be demoted further.");

            var prevRole = await _context.Roles.FirstOrDefaultAsync(r => r.Name == previousRoleName);
            if (prevRole == null) return BadRequest("Target role does not exist.");

            user.RoleId = prevRole.Id;
            await _context.SaveChangesAsync();
            return Ok(new { message = $"Successfully demoted to {previousRoleName}" });
        }

        // 6. TOGGLE STATUS: The "Kill Switch"
        [HttpPatch("toggle-status/{userId}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> ToggleStatus(int userId)
        {
            var user = await _context.Users.FindAsync(userId);
            if (user == null) return NotFound();

            user.IsActive = !user.IsActive;
            await _context.SaveChangesAsync();
            return Ok(new { isActive = user.IsActive, message = $"User is now {(user.IsActive ? "Active" : "Inactive")}" });
        }

        // 7. ASSIGN TO PROJECT: For Team Builder
        [HttpPatch("assign-to-project/{userId}")]
        [Authorize(Roles = "Admin,Manager")]
        public async Task<IActionResult> AssignToProject(int userId, [FromBody] int projectId)
        {
            var user = await _context.Users.FindAsync(userId);
            if (user == null) return NotFound("User not found");

            user.ProjectId = projectId;
            await _context.SaveChangesAsync();
            return Ok(new { message = "User added to project team" });
        }
        //8. Team-Lead sees his Team members
        [HttpGet("my-team")]
        [Authorize(Roles = "Team-Lead")]
        public async Task<IActionResult> GetMyTeam()
        {
            var userId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value ?? "0");

            // 1. Find the project this Team Lead is leading
            var project = await _context.Projects.FirstOrDefaultAsync(p => p.TeamLeadId == userId);

            if (project == null) return Ok(new List<object>()); // Return empty list if no project

            // 2. Get all engineers assigned to that project
            var team = await _context.Users
                .Where(u => u.ProjectId == project.Id && u.Role.Name == "Engineer")
                .Select(u => new {
                    u.Id,
                    u.FullName,
                    u.Email,
                    u.IsActive
                })
                .ToListAsync();

            return Ok(team);
        }
    }
}