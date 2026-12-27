package com.mmh.Spring_Security.Dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

@Schema(description = "Change username payload")
public record ChangeUsernameRequest(
        @Schema(description = "New username handle (3–20 lowercase letters, numbers, or underscores)", example = "jane_doe")
        @NotBlank(message = "New username is required")
        String newUsername
) {}