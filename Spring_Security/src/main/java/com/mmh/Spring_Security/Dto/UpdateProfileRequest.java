package com.mmh.Spring_Security.Dto;

public record UpdateProfileRequest(
        String fullName,
        String jobTitle
) {}