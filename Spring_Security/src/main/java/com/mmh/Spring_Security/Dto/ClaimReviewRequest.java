package com.mmh.Spring_Security.Dto;

import jakarta.validation.constraints.NotNull;

public record ClaimReviewRequest(
        @NotNull(message = "Approval decision is required") Boolean approved,
        String remark
) {}
