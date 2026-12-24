package com.mmh.Spring_Security.Service;

import com.mmh.Spring_Security.Dto.ClaimResponse;
import com.mmh.Spring_Security.Entity.AuditLog;
import com.mmh.Spring_Security.Entity.ClaimStatus;
import com.mmh.Spring_Security.Entity.ExpenseClaim;
import com.mmh.Spring_Security.Entity.Role;
import com.mmh.Spring_Security.Entity.User;
import com.mmh.Spring_Security.Exception.ResourceNotFoundException;
import com.mmh.Spring_Security.Mapper.ClaimMapper;
import com.mmh.Spring_Security.Repository.ExpenseClaimRepository;
import com.mmh.Spring_Security.Repository.UserRepository;
import lombok.RequiredArgsConstructor;
import net.sf.jasperreports.engine.*;
import net.sf.jasperreports.engine.data.JRMapCollectionDataSource;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import javax.sql.DataSource;
import java.io.InputStream;
import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.Date;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final DataSource dataSource;
    private final ExpenseClaimRepository claimRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;
    private final ClaimMapper claimMapper;

    private static final DateTimeFormatter DT_FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd");
    private final Map<String, JasperReport> compiledReportCache = new ConcurrentHashMap<>();

    private JasperReport getCompiledReport(String jrxmlFileName) throws Exception {
        JasperReport cached = compiledReportCache.get(jrxmlFileName);
        if (cached != null) return cached;

        try (InputStream stream = new ClassPathResource("reports/" + jrxmlFileName).getInputStream()) {
            JasperReport compiled = JasperCompileManager.compileReport(stream);
            compiledReportCache.put(jrxmlFileName, compiled);
            return compiled;
        }
    }

    public byte[] generateClaimVoucher(Long id, String requesterUsername) throws Exception {
        ExpenseClaim entity = claimRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Claim not found: " + id));
        User requester = userRepository.findByUsername(requesterUsername)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + requesterUsername));

        boolean isOwner = entity.getEmployee().getUsername().equals(requesterUsername);
        boolean isAdmin = requester.getRole() == Role.FINANCE_ADMIN;
        boolean isSameDeptManager = requester.getRole() == Role.MANAGER
                && entity.getEmployee().getDepartment() != null
                && entity.getEmployee().getDepartment().equalsIgnoreCase(requester.getDepartment());

        if (!isOwner && !isAdmin && !isSameDeptManager) {
            throw new AccessDeniedException("You are not authorized to export this claim voucher.");
        }

        ClaimResponse c = claimMapper.toResponse(entity);
        Map<String, Object> params = new HashMap<>();
        params.put("reportTitle", "Expense Claim Voucher");
        params.put("generatedAt", LocalDateTime.now().format(DT_FMT));
        params.put("claimId", c.id());
        params.put("title", c.title());
        params.put("category", c.category());
        params.put("amount", formatMMK(c.amount()));
        params.put("description", c.description() != null ? c.description() : "-");
        params.put("status", c.status());
        params.put("managerRemark", c.managerRemark() != null ? c.managerRemark() : "-");
        params.put("employeeName", c.employeeName() != null ? c.employeeName() : "-");
        params.put("approvedByName", c.approvedByName() != null ? c.approvedByName() : "-");
        params.put("createdAt", c.createdAt() != null ? c.createdAt().format(DT_FMT) : "-");

        return generatePdf("claim_voucher.jrxml", params, null);
    }

    public byte[] generateClaimsSummary(LocalDate startDate, LocalDate endDate, String status) throws Exception {
        ClaimStatus statusEnum = parseStatus(status);
        LocalDateTime startDt = startDate != null ? startDate.atStartOfDay() : null;
        LocalDateTime endDt = endDate != null ? endDate.atTime(LocalTime.MAX) : null;

        List<Object[]> stats = claimRepository.getSummaryStats(startDt, endDt, statusEnum);
        long count = 0;
        BigDecimal total = BigDecimal.ZERO;
        if (!stats.isEmpty() && stats.get(0) != null) {
            count = stats.get(0)[0] != null ? ((Number) stats.get(0)[0]).longValue() : 0;
            total = stats.get(0)[1] != null ? (BigDecimal) stats.get(0)[1] : BigDecimal.ZERO;
        }

        Map<String, Object> params = new HashMap<>();
        params.put("reportTitle", "SpendFlow - All Claims Summary Report");
        params.put("generatedBy", "Finance Admin");
        params.put("generatedAt", LocalDateTime.now().format(DT_FMT));
        params.put("totalCount", (int) count);
        params.put("totalAmount", formatMMK(total));
        params.put("startDate", startDate != null ? Date.valueOf(startDate) : null);
        params.put("endDate", endDate != null ? Date.valueOf(endDate) : null);
        params.put("status", status != null ? status : "ALL");

        return generatePdfWithProcedure("claims_summary.jrxml", params);
    }

    public byte[] generateManagerClaimsSummary(
            String managerUsername,
            LocalDate startDate,
            LocalDate endDate,
            String status) throws Exception {

        User manager = userRepository.findByUsername(managerUsername)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + managerUsername));

        if (manager.getDepartment() == null || manager.getDepartment().isBlank()) {
            throw new IllegalStateException("Manager is not assigned to any department.");
        }

        ClaimStatus statusEnum = parseStatus(status);
        LocalDateTime startDt = startDate != null ? startDate.atStartOfDay() : null;
        LocalDateTime endDt = endDate != null ? endDate.atTime(LocalTime.MAX) : null;

        List<ExpenseClaim> claims = claimRepository.findForReport(
                manager.getDepartment(), startDt, endDt, statusEnum
        );

        BigDecimal total = BigDecimal.ZERO;
        var rows = new ArrayList<>();
        for (ExpenseClaim entity : claims) {
            ClaimResponse c = claimMapper.toResponse(entity);
            BigDecimal amt = c.amount() != null ? c.amount() : BigDecimal.ZERO;
            total = total.add(amt);

            Map<String, Object> row = new HashMap<>();
            row.put("id", c.id());
            row.put("title", c.title() != null ? c.title() : "-");
            row.put("employeeName", c.employeeName() != null ? c.employeeName() : "-");
            row.put("category", c.category() != null ? c.category() : "-");
            row.put("amount", formatMMK(amt));
            row.put("status", c.status() != null ? c.status() : "-");
            row.put("createdAt", c.createdAt() != null ? c.createdAt().format(DATE_FMT) : "-");
            rows.add(row);
        }

        Map<String, Object> params = new HashMap<>();
        params.put("reportTitle", "SpendFlow - " + manager.getDepartment() + " Claims Report");
        params.put("generatedBy", manager.getFullName() + " (Manager)");
        params.put("generatedAt", LocalDateTime.now().format(DT_FMT));
        params.put("totalCount", claims.size());
        params.put("totalAmount", formatMMK(total));
        params.put("startDate", startDate != null ? Date.valueOf(startDate) : null);
        params.put("endDate", endDate != null ? Date.valueOf(endDate) : null);
        params.put("status", status != null ? status : "ALL");

        return generatePdf("claims_summary.jrxml", params, rows);
    }

    public byte[] generateAuditLogsReport(String filter) throws Exception {
        String normalized = (filter == null || filter.isBlank()) ? "ALL" : filter.toUpperCase();

        String reportTitle = switch (normalized) {
            case "LOGIN" -> "SpendFlow - Login & Logout Audit Report";
            case "REGISTER" -> "SpendFlow - Registration Audit Report";
            case "OTHER" -> "SpendFlow - Claims & Roles Audit Report";
            default -> "SpendFlow - Security Audit Log Report";
        };

        List<AuditLog> allLogs = auditLogService.getAllLogs();
        var rows = new ArrayList<>();

        for (AuditLog log : allLogs) {
            String action = log.getAction() != null ? log.getAction() : "";

            boolean matches = switch (normalized) {
                case "LOGIN" -> "USER_LOGIN".equals(action) || "USER_LOGOUT".equals(action);
                case "REGISTER" -> "USER_REGISTERED".equals(action);
                case "OTHER" -> !"USER_LOGIN".equals(action)
                        && !"USER_LOGOUT".equals(action)
                        && !"USER_REGISTERED".equals(action);
                default -> true;
            };

            if (!matches) continue;

            Map<String, Object> row = new HashMap<>();
            row.put("id", log.getId());
            row.put("actorUsername", log.getActorUsername() != null ? log.getActorUsername() : "-");
            row.put("action", !action.isEmpty() ? action : "-");
            row.put("claimId", log.getClaimId() != null ? String.valueOf(log.getClaimId()) : "-");
            row.put("timestamp", log.getTimestamp() != null ? log.getTimestamp().format(DT_FMT) : "-");
            rows.add(row);
        }

        Map<String, Object> params = new HashMap<>();
        params.put("reportTitle", reportTitle);
        params.put("generatedAt", LocalDateTime.now().format(DT_FMT));

        return generatePdf("audit_logs.jrxml", params, rows);
    }

    public byte[] generateCategorySummaryReport(LocalDate startDate, LocalDate endDate) throws Exception {
        LocalDateTime startDt = startDate != null ? startDate.atStartOfDay() : null;
        LocalDateTime endDt = endDate != null ? endDate.atTime(LocalTime.MAX) : null;

        List<ExpenseClaim> claims = claimRepository.findForReport(null, startDt, endDt, null);

        Map<String, Integer> countMap = new LinkedHashMap<>();
        Map<String, BigDecimal> sumMap = new LinkedHashMap<>();

        for (ExpenseClaim c : claims) {
            String cat = c.getCategory() != null ? String.valueOf(c.getCategory()) : "OTHER";
            BigDecimal amt = c.getAmount() != null ? c.getAmount() : BigDecimal.ZERO;
            countMap.put(cat, countMap.getOrDefault(cat, 0) + 1);
            sumMap.put(cat, sumMap.getOrDefault(cat, BigDecimal.ZERO).add(amt));
        }

        var rows = new ArrayList<>();
        for (String cat : countMap.keySet()) {
            Map<String, Object> row = new HashMap<>();
            row.put("category", cat);
            row.put("claimCount", countMap.get(cat));
            row.put("totalAmount", formatMMK(sumMap.get(cat)));
            rows.add(row);
        }

        String rangeLabel = (startDate != null || endDate != null)
                ? " (" + (startDate != null ? startDate : "Start") + " to " + (endDate != null ? endDate : "Today") + ")"
                : "";

        Map<String, Object> params = new HashMap<>();
        params.put("reportTitle", "SpendFlow - Category Expense Summary" + rangeLabel);
        params.put("generatedAt", LocalDateTime.now().format(DT_FMT));

        return generatePdf("department_summary.jrxml", params, rows);
    }

    private ClaimStatus parseStatus(String status) {
        if (status == null || status.isBlank() || "ALL".equalsIgnoreCase(status)) {
            return null;
        }
        return ClaimStatus.valueOf(status.toUpperCase());
    }

    private byte[] generatePdfWithProcedure(String jrxmlFileName, Map<String, Object> parameters) throws Exception {
        JasperReport jasperReport = getCompiledReport(jrxmlFileName);
        try (Connection connection = dataSource.getConnection()) {
            JasperPrint jasperPrint = JasperFillManager.fillReport(jasperReport, parameters, connection);
            return JasperExportManager.exportReportToPdf(jasperPrint);
        }
    }

    @SuppressWarnings({ "rawtypes", "unchecked" })
    private byte[] generatePdf(String jrxmlFileName, Map<String, Object> parameters, Collection rows) throws Exception {
        JasperReport jasperReport = getCompiledReport(jrxmlFileName);
        JRDataSource dataSource = (rows == null || rows.isEmpty())
                ? new JREmptyDataSource(1)
                : new JRMapCollectionDataSource(rows);
        JasperPrint jasperPrint = JasperFillManager.fillReport(jasperReport, parameters, dataSource);
        return JasperExportManager.exportReportToPdf(jasperPrint);
    }

    private String formatMMK(BigDecimal amount) {
        return String.format("%,.0f MMK", amount == null ? BigDecimal.ZERO : amount);
    }
}