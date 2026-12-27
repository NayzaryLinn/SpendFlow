package com.mmh.Spring_Security.Dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Active user summary")
public record UserSummaryResponse(
        @Schema(description = "User ID", example = "1")
        Long id,
        @Schema(description = "Username handle", example = "@john_doe")
        String username,
        @Schema(description = "Email address", example = "john.doe@company.com")
        String email,
        @Schema(description = "Full name", example = "John Doe")
        String fullName,
        @Schema(description = "Department name", example = "ENGINEERING")
        String department,
        @Schema(description = "Job title", example = "Team Member")
        String jobTitle,
        @Schema(description = "Assigned role", example = "EMPLOYEE")
        String role
) {}