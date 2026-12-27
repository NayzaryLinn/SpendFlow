package com.mmh.Spring_Security.Controller;

import com.mmh.Spring_Security.Dto.ErrorResponse;
import com.mmh.Spring_Security.Entity.AuditLog;
import com.mmh.Spring_Security.Service.AuditLogService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@Tag(name = "Admin", description = "Finance Admin system audit log endpoints")
public class AdminController {

    private final AuditLogService auditLogService;

    @GetMapping("/audit-logs")
    @PreAuthorize("hasRole('FINANCE_ADMIN')")
    @Operation(summary = "Get audit logs", description = "Returns all recorded security and expense workflow audit log entries (Finance Admin only).")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Audit logs retrieved"),
        @ApiResponse(responseCode = "401", description = "Authentication required", content = @Content),
        @ApiResponse(responseCode = "403", description = "Requires FINANCE_ADMIN role", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public List<AuditLog> getAuditLogs() {
        return auditLogService.getAllLogs();
    }
}
