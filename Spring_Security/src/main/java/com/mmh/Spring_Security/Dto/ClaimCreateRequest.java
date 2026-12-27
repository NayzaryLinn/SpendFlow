package com.mmh.Spring_Security.Dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;

@Schema(description = "Expense claim creation form fields")
public record ClaimCreateRequest(
        @Schema(description = "Claim title", example = "Client Flight Ticket")
        @NotBlank(message = "Title is required") String title,

        @Schema(description = "Expense category", allowableValues = {"TRAVEL", "MEALS", "SUPPLIES"}, example = "TRAVEL")
        @NotBlank(message = "Category is required")
        @Pattern(regexp = "^(TRAVEL|MEALS|SUPPLIES)$", message = "Category must be TRAVEL, MEALS, or SUPPLIES")
        String category,

        @Schema(description = "Claim amount (must be positive)", example = "125.50")
        @Positive(message = "Amount must be greater than 0") BigDecimal amount,
        @Schema(description = "Optional expense description or notes", example = "Round-trip airfare for client onboarding")
        String description
) {}