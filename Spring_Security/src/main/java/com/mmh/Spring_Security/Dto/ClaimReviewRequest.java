package com.mmh.Spring_Security.Dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

@Schema(description = "Manager review decision payload")
public record ClaimReviewRequest(
        @Schema(description = "True to approve, false to reject", example = "true")
        @NotNull(message = "Approval decision is required") Boolean approved,
        @Schema(description = "Optional review comment or rejection reason", example = "Approved per travel policy")
        String remark
) {}
