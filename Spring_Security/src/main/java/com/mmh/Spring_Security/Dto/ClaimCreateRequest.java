package com.mmh.Spring_Security.Dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;

public record ClaimCreateRequest(
        @NotBlank(message = "Title is required") String title,

        @NotBlank(message = "Category is required")
        @Pattern(regexp = "^(TRAVEL|MEALS|SUPPLIES)$", message = "Category must be TRAVEL, MEALS, or SUPPLIES")
        String category,

        @Positive(message = "Amount must be greater than 0") BigDecimal amount,
        String description
) {}