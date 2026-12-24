package com.mmh.Spring_Security.Repository;

import com.mmh.Spring_Security.Entity.ClaimStatus;
import com.mmh.Spring_Security.Entity.ExpenseClaim;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface ExpenseClaimRepository extends JpaRepository<ExpenseClaim, Long> {

    @EntityGraph(attributePaths = {"employee", "approvedBy"})
    List<ExpenseClaim> findByEmployeeUsernameOrderByCreatedAtDesc(String username);

    @EntityGraph(attributePaths = {"employee", "approvedBy"})
    List<ExpenseClaim> findByStatusOrderByCreatedAtDesc(ClaimStatus status);

    @EntityGraph(attributePaths = {"employee", "approvedBy"})
    List<ExpenseClaim> findAllByOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = {"employee", "approvedBy"})
    List<ExpenseClaim> findByStatusAndEmployeeDepartmentOrderByCreatedAtDesc(ClaimStatus status, String department);

    @EntityGraph(attributePaths = {"employee", "approvedBy"})
    List<ExpenseClaim> findByEmployeeDepartmentOrderByCreatedAtDesc(String department);

    @Query("""
        SELECT COUNT(c), COALESCE(SUM(c.amount), 0)
        FROM ExpenseClaim c
        WHERE (:startDate IS NULL OR c.createdAt >= :startDate)
          AND (:endDate IS NULL OR c.createdAt <= :endDate)
          AND (:status IS NULL OR c.status = :status)
    """)
    List<Object[]> getSummaryStats(
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate,
            @Param("status") ClaimStatus status
    );

    @EntityGraph(attributePaths = {"employee", "approvedBy"})
    @Query("""
        SELECT c FROM ExpenseClaim c
        WHERE (:department IS NULL OR c.employee.department = :department)
          AND (:startDate IS NULL OR c.createdAt >= :startDate)
          AND (:endDate IS NULL OR c.createdAt <= :endDate)
          AND (:status IS NULL OR c.status = :status)
        ORDER BY c.createdAt DESC
    """)
    List<ExpenseClaim> findForReport(
            @Param("department") String department,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate,
            @Param("status") ClaimStatus status
    );
}