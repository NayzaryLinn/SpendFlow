package com.mmh.Spring_Security.Controller;

import com.mmh.Spring_Security.Dto.ClaimCreateRequest;
import com.mmh.Spring_Security.Dto.ClaimResponse;
import com.mmh.Spring_Security.Dto.ClaimReviewRequest;
import com.mmh.Spring_Security.Entity.ClaimStatus;
import com.mmh.Spring_Security.Service.ClaimService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@RestController
@RequestMapping("/api/claims")
@RequiredArgsConstructor
public class ClaimController {

    private final ClaimService claimService;

    @GetMapping("/{id}/receipt")
    public ResponseEntity<Resource> viewReceipt(@PathVariable Long id, Authentication auth) {
        ClaimService.ReceiptFilePayload payload = claimService.getClaimReceipt(id, auth.getName());
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(payload.contentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + payload.fileName() + "\"")
                .body(payload.resource());
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ClaimResponse create(
            @Valid @ModelAttribute ClaimCreateRequest req,
            @RequestPart(value = "receipt", required = false) MultipartFile receipt,
            Authentication auth) {
        return claimService.createClaim(req, receipt, auth.getName());
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public List<ClaimResponse> getMyClaims(Authentication auth) {
        return claimService.getMyClaims(auth.getName());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public void deleteMyClaim(@PathVariable Long id, Authentication auth) {
        claimService.deleteMyClaim(id, auth.getName());
    }

    @GetMapping("/pending")
    @PreAuthorize("hasRole('MANAGER')")
    public List<ClaimResponse> getPendingClaims(Authentication auth) {
        return claimService.getPendingClaimsForManager(auth.getName());
    }

    @GetMapping("/department")
    @PreAuthorize("hasRole('MANAGER')")
    public List<ClaimResponse> getDepartmentClaims(Authentication auth) {
        return claimService.getDepartmentClaimsForManager(auth.getName());
    }

    @PutMapping("/{id}/review")
    @PreAuthorize("hasRole('MANAGER')")
    public ClaimResponse reviewClaim(@PathVariable Long id,
                                     @Valid @RequestBody ClaimReviewRequest req,
                                     Authentication auth) {
        return claimService.reviewClaim(id, req, auth.getName());
    }

    @GetMapping("/approved")
    @PreAuthorize("hasRole('FINANCE_ADMIN')")
    public List<ClaimResponse> getApprovedClaims() {
        return claimService.getClaimsByStatus(ClaimStatus.APPROVED);
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('FINANCE_ADMIN')")
    public List<ClaimResponse> getAllClaims() {
        return claimService.getAllClaims();
    }

    @PutMapping("/{id}/pay")
    @PreAuthorize("hasRole('FINANCE_ADMIN')")
    public ClaimResponse markAsPaid(@PathVariable Long id, Authentication auth) {
        return claimService.markAsPaid(id, auth.getName());
    }
}