using System.ComponentModel.DataAnnotations;

namespace ProjectManagementSystem.DTOs;

public class RegisterDto
{
    [Required]
    public string FullName { get; set; } = string.Empty;

    [Required, EmailAddress] // Requirement: Email Validation
    public string Email { get; set; } = string.Empty;

    [Required, MinLength(6)] // Requirement: Password Validation
    public string Password { get; set; } = string.Empty;

    [Required, Phone] // Requirement: Phone Validation
    public string PhoneNumber { get; set; } = string.Empty;

    public int RoleId { get; set; } // 1=Admin, 2=Manager, etc.
}