package com.mmh.Spring_Security.Dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ClaimResponse(
        Long id,
        String title,
        String category,
        BigDecimal amount,
        String description,
        String status,
        String managerRemark,
        String employeeName,
        String employeeDepartment,
        String approvedByName,
        boolean hasReceipt,
        LocalDateTime createdAt
) {}