package com.mmh.Spring_Security.Dto;

import jakarta.validation.constraints.NotBlank;

public record UpdateUserRoleRequest(
        @NotBlank(message = "Role is required")
        String role
) {}