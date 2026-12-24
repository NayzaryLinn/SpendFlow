package com.mmh.Spring_Security.Controller;

import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import com.mmh.Spring_Security.Entity.AuditLog;
import com.mmh.Spring_Security.Service.AuditLogService;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AuditLogService auditLogService;

    @GetMapping("/audit-logs")
    @PreAuthorize("hasRole('FINANCE_ADMIN')")
    public List<AuditLog> getAuditLogs() {
        return auditLogService.getAllLogs();
    }
}
