package com.mmh.Spring_Security.Service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import com.mmh.Spring_Security.Entity.AuditLog;
import com.mmh.Spring_Security.Repository.AuditLogRepository;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    public void log(String username, String action, Long claimId) {
        auditLogRepository.save(AuditLog.builder()
                .actorUsername(username)
                .action(action)
                .claimId(claimId)
                .build());
    }

    public List<AuditLog> getAllLogs() {
        return auditLogRepository.findAllByOrderByTimestampDesc();
    }
}
