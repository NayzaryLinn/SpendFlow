package com.mmh.Spring_Security.Controller;

import com.mmh.Spring_Security.Service.ReportService;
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
    public ResponseEntity<byte[]> exportClaimVoucher(@PathVariable Long id, Authentication auth) throws Exception {
        return pdfResponse(reportService.generateClaimVoucher(id, auth.getName()), "claim_voucher_" + id + ".pdf");
    }

    @GetMapping("/claims-summary")
    @PreAuthorize("hasRole('FINANCE_ADMIN')")
    public ResponseEntity<byte[]> exportClaimsSummary(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false, defaultValue = "ALL") String status) throws Exception {
        return pdfResponse(reportService.generateClaimsSummary(startDate, endDate, status), "claims_summary.pdf");
    }

    @GetMapping("/manager-summary")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<byte[]> exportManagerSummary(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false, defaultValue = "ALL") String status,
            Authentication auth) throws Exception {
        return pdfResponse(
                reportService.generateManagerClaimsSummary(auth.getName(), startDate, endDate, status),
                "team_claims_summary.pdf"
        );
    }

    @GetMapping("/audit-logs")
    @PreAuthorize("hasRole('FINANCE_ADMIN')")
    public ResponseEntity<byte[]> exportAuditLogs(
            @RequestParam(required = false, defaultValue = "ALL") String filter) throws Exception {
        String safeFilter = filter == null ? "ALL" : filter.toUpperCase();
        return pdfResponse(
                reportService.generateAuditLogsReport(safeFilter),
                "audit_logs_" + safeFilter.toLowerCase() + ".pdf"
        );
    }

    @GetMapping("/department-summary")
    @PreAuthorize("hasRole('FINANCE_ADMIN')")
    public ResponseEntity<byte[]> exportCategorySummary(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) throws Exception {
        return pdfResponse(
                reportService.generateCategorySummaryReport(startDate, endDate),
                "category_summary.pdf"
        );
    }
}