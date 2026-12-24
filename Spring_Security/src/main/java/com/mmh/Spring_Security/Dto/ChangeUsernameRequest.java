package com.mmh.Spring_Security.Dto;

import jakarta.validation.constraints.NotBlank;

public record ChangeUsernameRequest(
        @NotBlank(message = "New username is required")
        String newUsername
) {}