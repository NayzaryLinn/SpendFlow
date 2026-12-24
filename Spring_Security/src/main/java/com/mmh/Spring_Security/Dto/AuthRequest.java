package com.mmh.Spring_Security.Dto;

import jakarta.validation.constraints.NotBlank;

public record AuthRequest(
        @NotBlank(message = "Username or Email is required") String identifier,
        @NotBlank(message = "Password is required") String password
) {}