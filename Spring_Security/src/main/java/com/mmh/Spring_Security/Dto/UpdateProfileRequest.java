package com.mmh.Spring_Security.Dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Profile update payload")
public record UpdateProfileRequest(
        @Schema(description = "Updated full name", example = "John A. Doe")
        String fullName,
        @Schema(description = "Updated job title", example = "Senior Backend Engineer")
        String jobTitle
) {}