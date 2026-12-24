package com.mmh.Spring_Security.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.mmh.Spring_Security.Entity.AuditLog;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    List<AuditLog> findAllByOrderByTimestampDesc();
}