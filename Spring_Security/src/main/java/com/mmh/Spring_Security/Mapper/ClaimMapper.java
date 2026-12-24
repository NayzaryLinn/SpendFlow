package com.mmh.Spring_Security.Mapper;

import com.mmh.Spring_Security.Dto.ClaimCreateRequest;
import com.mmh.Spring_Security.Dto.ClaimResponse;
import com.mmh.Spring_Security.Entity.ClaimStatus;
import com.mmh.Spring_Security.Entity.ExpenseClaim;
import com.mmh.Spring_Security.Entity.User;
import org.springframework.stereotype.Component;

@Component
public class ClaimMapper {

    public ExpenseClaim toEntity(ClaimCreateRequest dto, User employee, String receiptFileName, String receiptContentType) {
        return ExpenseClaim.builder()
                .title(dto.title())
                .category(dto.category())
                .amount(dto.amount())
                .description(dto.description())
                .receiptFileName(receiptFileName)
                .receiptContentType(receiptContentType)
                .status(ClaimStatus.PENDING)
                .employee(employee)
                .build();
    }

    public ClaimResponse toResponse(ExpenseClaim claim) {
        return new ClaimResponse(
                claim.getId(),
                claim.getTitle(),
                claim.getCategory(),
                claim.getAmount(),
                claim.getDescription(),
                claim.getStatus().name(),
                claim.getManagerRemark(),
                claim.getEmployee().getFullName(),
                claim.getEmployee().getDepartment(),
                claim.getApprovedBy() != null ? claim.getApprovedBy().getFullName() : null,
                claim.getReceiptFileName() != null && !claim.getReceiptFileName().isBlank(),
                claim.getCreatedAt()
        );
    }
}