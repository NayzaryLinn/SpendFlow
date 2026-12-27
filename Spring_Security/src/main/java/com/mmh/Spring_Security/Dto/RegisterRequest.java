package com.mmh.Spring_Security.Dto;

import com.mmh.Spring_Security.Entity.Role;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;

@Schema(description = "User registration payload")
public record RegisterRequest(
        @Schema(description = "User full name", example = "John Doe")
        @NotBlank(message = "Full name is required")
        String fullName,

        // Optional — if blank, AuthService auto-generates @username from email
        @Schema(description = "Optional username handle (auto-generated from email if omitted)", example = "john_doe")
        String username,

        @Schema(description = "Valid email address", example = "john.doe@company.com")
        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email format")
        String email,

        @Schema(description = "Strong password (8+ chars, 1 uppercase, 1 digit, 1 special char)", example = "Secret@123")
        @NotBlank(message = "Password is required")
        @Pattern(
                regexp = ValidationConstants.PASSWORD_REGEX,
                message = ValidationConstants.PASSWORD_MSG
        )
        String password,

        @Schema(description = "Department or team name", example = "ENGINEERING")
        @NotBlank(message = "Department/Team is required")
        String department,

        @Schema(description = "Account role", example = "EMPLOYEE")
        @NotNull(message = "Role is required")
        Role role
) {}