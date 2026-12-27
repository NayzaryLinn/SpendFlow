package com.mmh.Spring_Security.Controller;

import com.mmh.Spring_Security.Dto.ErrorResponse;
import com.mmh.Spring_Security.Service.ReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
@Tag(name = "Reports", description = "PDF report exports for claim vouchers, organization/team summaries, categories, and audit logs")
public class ReportController {

    private final ReportService reportService;

    private ResponseEntity<byte[]> pdfResponse(byte[] pdf, String filename) {
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=" + filename)
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }

    @GetMapping("/claim-voucher/{id}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Export claim voucher PDF", description = "Generates a PDF voucher for a specific expense claim.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "PDF claim voucher generated", content = @Content(mediaType = MediaType.APPLICATION_PDF_VALUE, schema = @Schema(type = "string", format = "binary"))),
        @ApiResponse(responseCode = "401", description = "Authentication required", content = @Content),
        @ApiResponse(responseCode = "403", description = "Not authorized to export this claim voucher", content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
        @ApiResponse(responseCode = "404", description = "Claim not found", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public ResponseEntity<byte[]> exportClaimVoucher(
            @Parameter(description = "Expense claim ID", required = true) @PathVariable Long id,
            Authentication auth) throws Exception {
        return pdfResponse(reportService.generateClaimVoucher(id, auth.getName()), "claim_voucher_" + id + ".pdf");
    }

    @GetMapping("/claims-summary")
    @PreAuthorize("hasRole('FINANCE_ADMIN')")
    @Operation(summary = "Export organization claims summary PDF", description = "Generates a PDF summary of all claims filtered by optional date range and status (Finance Admin only).")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "PDF claims summary generated", content = @Content(mediaType = MediaType.APPLICATION_PDF_VALUE, schema = @Schema(type = "string", format = "binary"))),
        @ApiResponse(responseCode = "401", description = "Authentication required", content = @Content),
        @ApiResponse(responseCode = "403", description = "Requires FINANCE_ADMIN role", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public ResponseEntity<byte[]> exportClaimsSummary(
            @Parameter(description = "Start date filter (ISO yyyy-MM-dd)", example = "2026-01-01") @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "End date filter (ISO yyyy-MM-dd)", example = "2026-12-31") @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @Parameter(description = "Claim status filter (ALL, PENDING, APPROVED, REJECTED, PAID)", example = "ALL") @RequestParam(required = false, defaultValue = "ALL") String status) throws Exception {
        return pdfResponse(reportService.generateClaimsSummary(startDate, endDate, status), "claims_summary.pdf");
    }

    @GetMapping("/manager-summary")
    @PreAuthorize("hasRole('MANAGER')")
    @Operation(summary = "Export team claims summary PDF", description = "Generates a PDF claims summary for the authenticated Manager's department.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "PDF team claims summary generated", content = @Content(mediaType = MediaType.APPLICATION_PDF_VALUE, schema = @Schema(type = "string", format = "binary"))),
        @ApiResponse(responseCode = "401", description = "Authentication required", content = @Content),
        @ApiResponse(responseCode = "403", description = "Requires MANAGER role", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public ResponseEntity<byte[]> exportManagerSummary(
            @Parameter(description = "Start date filter (ISO yyyy-MM-dd)", example = "2026-01-01") @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "End date filter (ISO yyyy-MM-dd)", example = "2026-12-31") @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @Parameter(description = "Claim status filter (ALL, PENDING, APPROVED, REJECTED, PAID)", example = "ALL") @RequestParam(required = false, defaultValue = "ALL") String status,
            Authentication auth) throws Exception {
        return pdfResponse(
                reportService.generateManagerClaimsSummary(auth.getName(), startDate, endDate, status),
                "team_claims_summary.pdf"
        );
    }

    @GetMapping("/audit-logs")
    @PreAuthorize("hasRole('FINANCE_ADMIN')")
    @Operation(summary = "Export audit logs PDF", description = "Generates a PDF report of system audit logs filtered by action category (Finance Admin only).")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "PDF audit logs report generated", content = @Content(mediaType = MediaType.APPLICATION_PDF_VALUE, schema = @Schema(type = "string", format = "binary"))),
        @ApiResponse(responseCode = "401", description = "Authentication required", content = @Content),
        @ApiResponse(responseCode = "403", description = "Requires FINANCE_ADMIN role", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public ResponseEntity<byte[]> exportAuditLogs(
            @Parameter(description = "Audit log filter (e.g. ALL, CLAIMS, AUTH, USERS)", example = "ALL") @RequestParam(required = false, defaultValue = "ALL") String filter) throws Exception {
        String safeFilter = filter == null ? "ALL" : filter.toUpperCase();
        return pdfResponse(
                reportService.generateAuditLogsReport(safeFilter),
                "audit_logs_" + safeFilter.toLowerCase() + ".pdf"
        );
    }

    @GetMapping("/department-summary")
    @PreAuthorize("hasRole('FINANCE_ADMIN')")
    @Operation(summary = "Export category/department summary PDF", description = "Generates a PDF summary grouped by category/department for an optional date range (Finance Admin only).")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "PDF category summary generated", content = @Content(mediaType = MediaType.APPLICATION_PDF_VALUE, schema = @Schema(type = "string", format = "binary"))),
        @ApiResponse(responseCode = "401", description = "Authentication required", content = @Content),
        @ApiResponse(responseCode = "403", description = "Requires FINANCE_ADMIN role", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public ResponseEntity<byte[]> exportCategorySummary(
            @Parameter(description = "Start date filter (ISO yyyy-MM-dd)", example = "2026-01-01") @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "End date filter (ISO yyyy-MM-dd)", example = "2026-12-31") @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) throws Exception {
        return pdfResponse(
                reportService.generateCategorySummaryReport(startDate, endDate),
                "category_summary.pdf"
        );
    }
}