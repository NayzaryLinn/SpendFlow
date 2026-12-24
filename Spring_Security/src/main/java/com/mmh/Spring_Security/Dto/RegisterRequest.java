package com.mmh.Spring_Security.Dto;

import com.mmh.Spring_Security.Entity.Role;
import jakarta.validation.constraints.*;

public record RegisterRequest(
        @NotBlank(message = "Full name is required")
        String fullName,

        // Optional — if blank, AuthService auto-generates @username from email
        String username,

        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email format")
        String email,

        @NotBlank(message = "Password is required")
        @Pattern(
                regexp = ValidationConstants.PASSWORD_REGEX,
                message = ValidationConstants.PASSWORD_MSG
        )
        String password,

        @NotBlank(message = "Department/Team is required")
        String department,

        @NotNull(message = "Role is required")
        Role role
) {}