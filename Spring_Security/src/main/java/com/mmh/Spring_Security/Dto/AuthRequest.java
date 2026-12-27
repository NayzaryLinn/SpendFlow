package com.mmh.Spring_Security.Dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

@Schema(description = "Login credentials payload")
public record AuthRequest(
        @Schema(description = "Username (e.g. @john_doe) or registered email address", example = "john.doe@company.com")
        @NotBlank(message = "Username or Email is required") String identifier,
        @Schema(description = "Account password", example = "Secret@123")
        @NotBlank(message = "Password is required") String password
) {}