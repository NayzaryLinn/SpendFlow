package com.mmh.Spring_Security.Dto;

public record UserSummaryResponse(
        Long id,
        String username,
        String email,
        String fullName,
        String department,
        String jobTitle,
        String role
) {}