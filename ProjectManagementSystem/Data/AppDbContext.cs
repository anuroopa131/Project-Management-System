using Microsoft.EntityFrameworkCore;
using ProjectManagementSystem.Models;

namespace ProjectManagementSystem.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users { get; set; }
    public DbSet<Role> Roles { get; set; }
    public DbSet<Project> Projects { get; set; }
    public DbSet<ProjectTask> Tasks { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Keep your existing table mappings
        modelBuilder.Entity<Role>().ToTable("Roles");
        modelBuilder.Entity<User>().ToTable("Users");
        modelBuilder.Entity<Project>().ToTable("Projects");
        modelBuilder.Entity<ProjectTask>().ToTable("Tasks");

        // --- THE FIX ---
        modelBuilder.Entity<Project>(entity =>
        {
            entity.HasKey(p => p.Id);
            entity.Property(p => p.TeamLeadId).HasColumnName("TeamLeadId");

            // Tell EF: One Project has Many Engineers (Users)
            entity.HasMany(p => p.Engineers)
                  .WithOne(u => u.Project)
                  .HasForeignKey(u => u.ProjectId)
                  .OnDelete(DeleteBehavior.SetNull); // Keep users if project is deleted
        });
    }
}