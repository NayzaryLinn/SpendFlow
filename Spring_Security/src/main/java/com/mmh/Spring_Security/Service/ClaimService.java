package com.mmh.Spring_Security.Service;

import com.mmh.Spring_Security.Dto.ClaimCreateRequest;
import com.mmh.Spring_Security.Dto.ClaimResponse;
import com.mmh.Spring_Security.Dto.ClaimReviewRequest;
import com.mmh.Spring_Security.Entity.ClaimStatus;
import com.mmh.Spring_Security.Entity.ExpenseClaim;
import com.mmh.Spring_Security.Entity.Role;
import com.mmh.Spring_Security.Entity.User;
import com.mmh.Spring_Security.Exception.ResourceNotFoundException;
import com.mmh.Spring_Security.Mapper.ClaimMapper;
import com.mmh.Spring_Security.Repository.ExpenseClaimRepository;
import com.mmh.Spring_Security.Repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import java.text.DecimalFormat;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ClaimService {

    private final ExpenseClaimRepository claimRepository;
    private final UserRepository userRepository;
    private final ClaimMapper claimMapper;
    private final AuditLogService auditLogService;
    private final FileStorageService fileStorageService;
    private final EmailService emailService;

    @Transactional
    public ClaimResponse createClaim(ClaimCreateRequest request, MultipartFile receipt, String username) {
        User employee = getUser(username);

        String storedFileName = null;
        String contentType = null;
        if (receipt != null && !receipt.isEmpty()) {
            storedFileName = fileStorageService.storeReceipt(receipt);
            contentType = receipt.getContentType();
        }

        ExpenseClaim claim = claimMapper.toEntity(request, employee, storedFileName, contentType);
        ExpenseClaim saved = claimRepository.save(claim);

        auditLogService.log(username, "CREATED_CLAIM", saved.getId());

        List<User> targetManagers = userRepository.findByRoleAndDepartment(Role.MANAGER, employee.getDepartment());
        if (targetManagers.isEmpty()) {
            targetManagers = userRepository.findByRole(Role.FINANCE_ADMIN);
        }

        String formattedAmount = formatAmount(saved.getAmount());
        boolean hasReceipt = saved.getReceiptFileName() != null;

        for (User manager : targetManagers) {
            if (!manager.getUsername().equals(employee.getUsername())) {
                emailService.sendNewClaimToManager(
                        manager.getEmail(),
                        manager.getFullName(),
                        employee.getFullName(),
                        employee.getDepartment(),
                        saved.getTitle(),
                        String.valueOf(saved.getCategory()),
                        formattedAmount,
                        hasReceipt
                );
            }
        }

        return claimMapper.toResponse(saved);
    }

    public List<ClaimResponse> getMyClaims(String username) {
        return claimRepository.findByEmployeeUsernameOrderByCreatedAtDesc(username)
                .stream()
                .map(claimMapper::toResponse)
                .toList();
    }

    @Transactional
    public void deleteMyClaim(Long claimId, String username) {
        ExpenseClaim claim = getClaim(claimId);

        if (!claim.getEmployee().getUsername().equals(username)) {
            throw new AccessDeniedException("You can only delete your own claims.");
        }
        if (claim.getStatus() != ClaimStatus.PENDING) {
            throw new IllegalStateException("Only PENDING claims can be deleted.");
        }

        fileStorageService.deleteReceipt(claim.getReceiptFileName());
        claimRepository.delete(claim);
        auditLogService.log(username, "DELETED_CLAIM", claimId);
    }

    public List<ClaimResponse> getClaimsByStatus(ClaimStatus status) {
        return claimRepository.findByStatusOrderByCreatedAtDesc(status)
                .stream()
                .map(claimMapper::toResponse)
                .toList();
    }

    public List<ClaimResponse> getPendingClaimsForManager(String managerUsername) {
        User manager = getUser(managerUsername);

        if (manager.getDepartment() == null || manager.getDepartment().isBlank()) {
            throw new IllegalStateException("Manager is not assigned to any department.");
        }

        return claimRepository
                .findByStatusAndEmployeeDepartmentOrderByCreatedAtDesc(ClaimStatus.PENDING, manager.getDepartment())
                .stream()
                .map(claimMapper::toResponse)
                .toList();
    }

    public List<ClaimResponse> getDepartmentClaimsForManager(String managerUsername) {
        User manager = getUser(managerUsername);

        if (manager.getDepartment() == null || manager.getDepartment().isBlank()) {
            throw new IllegalStateException("Manager is not assigned to any department.");
        }

        return claimRepository
                .findByEmployeeDepartmentOrderByCreatedAtDesc(manager.getDepartment())
                .stream()
                .map(claimMapper::toResponse)
                .toList();
    }

    public List<ClaimResponse> getAllClaims() {
        return claimRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(claimMapper::toResponse)
                .toList();
    }

    @Transactional
    public ClaimResponse reviewClaim(Long claimId, ClaimReviewRequest request, String managerUsername) {
        ExpenseClaim claim = getClaim(claimId);
        User manager = getUser(managerUsername);

        if (claim.getEmployee().getUsername().equals(managerUsername)) {
            throw new AccessDeniedException("Self-approval is not permitted.");
        }

        if (claim.getEmployee().getDepartment() == null ||
                !claim.getEmployee().getDepartment().equalsIgnoreCase(manager.getDepartment())) {
            throw new AccessDeniedException("You can only review claims from your own department.");
        }

        if (claim.getStatus() != ClaimStatus.PENDING) {
            throw new IllegalStateException("Claim has already been reviewed.");
        }

        claim.setStatus(request.approved() ? ClaimStatus.APPROVED : ClaimStatus.REJECTED);
        claim.setManagerRemark(request.remark());
        claim.setApprovedBy(manager);

        ExpenseClaim updated = claimRepository.save(claim);
        auditLogService.log(managerUsername, "REVIEWED_" + updated.getStatus(), claimId);

        List<String> adminEmails = request.approved()
                ? userRepository.findByRole(Role.FINANCE_ADMIN).stream().map(User::getEmail).toList()
                : List.of();

        emailService.sendClaimReviewedNotifications(
                updated.getEmployee().getEmail(),
                updated.getEmployee().getFullName(),
                manager.getFullName(),
                updated.getTitle(),
                String.valueOf(updated.getCategory()),
                formatAmount(updated.getAmount()),
                request.approved(),
                request.remark(),
                adminEmails
        );

        return claimMapper.toResponse(updated);
    }

    @Transactional
    public ClaimResponse markAsPaid(Long claimId, String financeUsername) {
        ExpenseClaim claim = getClaim(claimId);
        User financeAdmin = getUser(financeUsername);

        if (claim.getStatus() != ClaimStatus.APPROVED) {
            throw new IllegalStateException("Only APPROVED claims can be marked as PAID.");
        }

        claim.setStatus(ClaimStatus.PAID);
        ExpenseClaim updated = claimRepository.save(claim);
        auditLogService.log(financeUsername, "MARKED_PAID", claimId);

        User approver = updated.getApprovedBy();
        emailService.sendClaimPaidNotifications(
                updated.getEmployee().getEmail(),
                updated.getEmployee().getFullName(),
                approver != null ? approver.getEmail() : null,
                approver != null ? approver.getFullName() : "Manager",
                financeAdmin.getFullName(),
                updated.getTitle(),
                formatAmount(updated.getAmount())
        );

        return claimMapper.toResponse(updated);
    }

    public ReceiptFilePayload getClaimReceipt(Long claimId, String requesterUsername) {
        ExpenseClaim claim = getClaim(claimId);
        User requester = getUser(requesterUsername);

        boolean isOwner = claim.getEmployee().getUsername().equals(requesterUsername);
        boolean isAdmin = requester.getRole() == Role.FINANCE_ADMIN;
        boolean isSameDeptManager = requester.getRole() == Role.MANAGER
                && claim.getEmployee().getDepartment() != null
                && claim.getEmployee().getDepartment().equalsIgnoreCase(requester.getDepartment());

        if (!isOwner && !isAdmin && !isSameDeptManager) {
            throw new AccessDeniedException("You are not authorized to view this receipt.");
        }
        if (claim.getReceiptFileName() == null) {
            throw new ResourceNotFoundException("No receipt attached to this claim.");
        }

        Resource resource = fileStorageService.loadReceipt(claim.getReceiptFileName());
        return new ReceiptFilePayload(resource, claim.getReceiptContentType(), claim.getReceiptFileName());
    }

    public record ReceiptFilePayload(Resource resource, String contentType, String fileName) {}

    private String formatAmount(Number amount) {
        return new DecimalFormat("#,##0.00").format(amount != null ? amount : 0);
    }

    private User getUser(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));
    }

    private ExpenseClaim getClaim(Long id) {
        return claimRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Claim not found with ID: " + id));
    }
}