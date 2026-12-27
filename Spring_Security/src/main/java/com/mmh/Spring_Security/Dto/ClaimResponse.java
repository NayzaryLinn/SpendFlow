package com.mmh.Spring_Security.Dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Schema(description = "Expense claim details")
public record ClaimResponse(
        @Schema(description = "Claim ID", example = "1")
        Long id,
        @Schema(description = "Claim title", example = "Client Flight Ticket")
        String title,
        @Schema(description = "Expense category", example = "TRAVEL")
        String category,
        @Schema(description = "Claim amount", example = "125.50")
        BigDecimal amount,
        @Schema(description = "Expense description", example = "Round-trip airfare for client onboarding")
        String description,
        @Schema(description = "Current workflow status", example = "PENDING")
        String status,
        @Schema(description = "Optional remark provided by reviewing manager")
        String managerRemark,
        @Schema(description = "Submitting employee's full name", example = "John Doe")
        String employeeName,
        @Schema(description = "Submitting employee's department", example = "ENGINEERING")
        String employeeDepartment,
        @Schema(description = "Approving/reviewing manager's full name")
        String approvedByName,
        @Schema(description = "Whether a receipt file is attached", example = "true")
        boolean hasReceipt,
        @Schema(description = "Claim submission timestamp")
        LocalDateTime createdAt
) {}