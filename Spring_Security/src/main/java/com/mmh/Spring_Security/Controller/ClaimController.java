package com.mmh.Spring_Security.Controller;

import com.mmh.Spring_Security.Dto.ClaimCreateRequest;
import com.mmh.Spring_Security.Dto.ClaimResponse;
import com.mmh.Spring_Security.Dto.ClaimReviewRequest;
import com.mmh.Spring_Security.Dto.ErrorResponse;
import com.mmh.Spring_Security.Entity.ClaimStatus;
import com.mmh.Spring_Security.Service.ClaimService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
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
@Tag(name = "Expense Claims", description = "Expense claim creation, receipt retrieval, manager review, and finance reimbursement endpoints")
public class ClaimController {

    private final ClaimService claimService;

    @GetMapping("/{id}/receipt")
    @Operation(summary = "View claim receipt", description = "Streams the uploaded receipt file for a claim. Accessible to the claim owner, their department manager, or Finance Admin.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Receipt file returned", content = @Content(schema = @Schema(type = "string", format = "binary"))),
        @ApiResponse(responseCode = "401", description = "Authentication required", content = @Content),
        @ApiResponse(responseCode = "403", description = "Not authorized to view this receipt", content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
        @ApiResponse(responseCode = "404", description = "Claim or receipt not found", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public ResponseEntity<Resource> viewReceipt(
            @Parameter(description = "Expense claim ID", required = true) @PathVariable Long id,
            Authentication auth) {
        ClaimService.ReceiptFilePayload payload = claimService.getClaimReceipt(id, auth.getName());
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(payload.contentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + payload.fileName() + "\"")
                .body(payload.resource());
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('EMPLOYEE')")
    @Operation(summary = "Submit a new expense claim", description = "Creates a new expense claim with an optional receipt file attachment (Employee only).")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Claim created successfully", content = @Content(schema = @Schema(implementation = ClaimResponse.class))),
        @ApiResponse(responseCode = "400", description = "Invalid claim details or receipt file", content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
        @ApiResponse(responseCode = "401", description = "Authentication required", content = @Content),
        @ApiResponse(responseCode = "403", description = "Requires EMPLOYEE role", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public ClaimResponse create(
            @Valid @ModelAttribute ClaimCreateRequest req,
            @Parameter(description = "Optional receipt attachment (image or PDF)") @RequestPart(value = "receipt", required = false) MultipartFile receipt,
            Authentication auth) {
        return claimService.createClaim(req, receipt, auth.getName());
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('EMPLOYEE')")
    @Operation(summary = "Get my claims", description = "Lists all expense claims submitted by the authenticated Employee.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Employee claims retrieved"),
        @ApiResponse(responseCode = "401", description = "Authentication required", content = @Content),
        @ApiResponse(responseCode = "403", description = "Requires EMPLOYEE role", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public List<ClaimResponse> getMyClaims(Authentication auth) {
        return claimService.getMyClaims(auth.getName());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('EMPLOYEE')")
    @Operation(summary = "Delete my pending claim", description = "Deletes a PENDING expense claim owned by the authenticated Employee.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Claim deleted"),
        @ApiResponse(responseCode = "400", description = "Only PENDING claims can be deleted", content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
        @ApiResponse(responseCode = "401", description = "Authentication required", content = @Content),
        @ApiResponse(responseCode = "403", description = "Not authorized or not claim owner", content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
        @ApiResponse(responseCode = "404", description = "Claim not found", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public void deleteMyClaim(
            @Parameter(description = "Expense claim ID", required = true) @PathVariable Long id,
            Authentication auth) {
        claimService.deleteMyClaim(id, auth.getName());
    }

    @GetMapping("/pending")
    @PreAuthorize("hasRole('MANAGER')")
    @Operation(summary = "Get pending department claims", description = "Lists all PENDING expense claims in the authenticated Manager's department.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Pending department claims retrieved"),
        @ApiResponse(responseCode = "401", description = "Authentication required", content = @Content),
        @ApiResponse(responseCode = "403", description = "Requires MANAGER role", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public List<ClaimResponse> getPendingClaims(Authentication auth) {
        return claimService.getPendingClaimsForManager(auth.getName());
    }

    @GetMapping("/department")
    @PreAuthorize("hasRole('MANAGER')")
    @Operation(summary = "Get all department claims", description = "Lists all expense claims across statuses for the authenticated Manager's department.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Department claims retrieved"),
        @ApiResponse(responseCode = "401", description = "Authentication required", content = @Content),
        @ApiResponse(responseCode = "403", description = "Requires MANAGER role", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public List<ClaimResponse> getDepartmentClaims(Authentication auth) {
        return claimService.getDepartmentClaimsForManager(auth.getName());
    }

    @PutMapping("/{id}/review")
    @PreAuthorize("hasRole('MANAGER')")
    @Operation(summary = "Approve or reject a claim", description = "Reviews a PENDING claim from the Manager's department, updating its status to APPROVED or REJECTED.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Claim reviewed", content = @Content(schema = @Schema(implementation = ClaimResponse.class))),
        @ApiResponse(responseCode = "400", description = "Invalid input or claim already reviewed", content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
        @ApiResponse(responseCode = "401", description = "Authentication required", content = @Content),
        @ApiResponse(responseCode = "403", description = "Requires MANAGER role for same department", content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
        @ApiResponse(responseCode = "404", description = "Claim not found", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public ClaimResponse reviewClaim(
            @Parameter(description = "Expense claim ID", required = true) @PathVariable Long id,
            @Valid @RequestBody ClaimReviewRequest req,
            Authentication auth) {
        return claimService.reviewClaim(id, req, auth.getName());
    }

    @GetMapping("/approved")
    @PreAuthorize("hasRole('FINANCE_ADMIN')")
    @Operation(summary = "Get approved claims", description = "Lists all APPROVED claims awaiting reimbursement (Finance Admin only).")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Approved claims retrieved"),
        @ApiResponse(responseCode = "401", description = "Authentication required", content = @Content),
        @ApiResponse(responseCode = "403", description = "Requires FINANCE_ADMIN role", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public List<ClaimResponse> getApprovedClaims() {
        return claimService.getClaimsByStatus(ClaimStatus.APPROVED);
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('FINANCE_ADMIN')")
    @Operation(summary = "Get all claims", description = "Lists all expense claims across the organization (Finance Admin only).")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "All claims retrieved"),
        @ApiResponse(responseCode = "401", description = "Authentication required", content = @Content),
        @ApiResponse(responseCode = "403", description = "Requires FINANCE_ADMIN role", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public List<ClaimResponse> getAllClaims() {
        return claimService.getAllClaims();
    }

    @PutMapping("/{id}/pay")
    @PreAuthorize("hasRole('FINANCE_ADMIN')")
    @Operation(summary = "Mark claim as paid", description = "Marks an APPROVED expense claim as PAID and notifies the employee and manager (Finance Admin only).")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Claim marked as PAID", content = @Content(schema = @Schema(implementation = ClaimResponse.class))),
        @ApiResponse(responseCode = "400", description = "Claim is not in APPROVED status", content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
        @ApiResponse(responseCode = "401", description = "Authentication required", content = @Content),
        @ApiResponse(responseCode = "403", description = "Requires FINANCE_ADMIN role", content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
        @ApiResponse(responseCode = "404", description = "Claim not found", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public ClaimResponse markAsPaid(
            @Parameter(description = "Expense claim ID", required = true) @PathVariable Long id,
            Authentication auth) {
        return claimService.markAsPaid(id, auth.getName());
    }
}