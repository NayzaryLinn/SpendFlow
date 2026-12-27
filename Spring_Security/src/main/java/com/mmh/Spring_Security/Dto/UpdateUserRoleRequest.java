package com.mmh.Spring_Security.Dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

@Schema(description = "User role assignment payload")
public record UpdateUserRoleRequest(
        @Schema(description = "Target role", allowableValues = {"EMPLOYEE", "MANAGER", "FINANCE_ADMIN"}, example = "MANAGER")
        @NotBlank(message = "Role is required")
        String role
) {}