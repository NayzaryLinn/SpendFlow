package com.mmh.Spring_Security.Entity;

import java.time.LocalDateTime;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "audit_logs")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@Schema(description = "Audit log entry")
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "Audit log ID", example = "1")
    private Long id;

    @Schema(description = "Username of the actor who performed the action", example = "@john_doe")
    private String actorUsername;
    @Schema(description = "Action identifier", example = "CREATED_CLAIM")
    private String action;
    @Schema(description = "Associated expense claim ID, if applicable", example = "42")
    private Long claimId;
    @Schema(description = "Timestamp when the audit entry was recorded")
    private LocalDateTime timestamp;

    @PrePersist
    protected void onCreate() {
        this.timestamp = LocalDateTime.now();
    }
}
