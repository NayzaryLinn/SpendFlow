package com.mmh.Spring_Security.Repository;

import com.mmh.Spring_Security.Entity.Role;
import com.mmh.Spring_Security.Entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);
    Optional<User> findByEmail(String email);
    Optional<User> findByUsernameOrEmail(String username, String email);

    List<User> findByRole(Role role);
    List<User> findByRoleAndDepartment(Role role, String department);

    List<User> findByActiveTrue();
    List<User> findByRoleAndActiveTrue(Role role);
    boolean existsByRoleAndActiveTrue(Role role);
    boolean existsByRoleAndDepartmentAndActiveTrue(Role role, String department);
}