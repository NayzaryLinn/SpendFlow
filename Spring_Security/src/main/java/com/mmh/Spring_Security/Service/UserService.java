package com.mmh.Spring_Security.Service;

import com.mmh.Spring_Security.Dto.ChangePasswordRequest;
import com.mmh.Spring_Security.Dto.UpdateProfileRequest;
import com.mmh.Spring_Security.Dto.UserSummaryResponse;
import com.mmh.Spring_Security.Entity.Role;
import com.mmh.Spring_Security.Entity.User;
import com.mmh.Spring_Security.Exception.BadRequestException;
import com.mmh.Spring_Security.Exception.ResourceNotFoundException;
import com.mmh.Spring_Security.Mapper.UserMapper;
import com.mmh.Spring_Security.Repository.UserRepository;
import com.mmh.Spring_Security.Security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final AuditLogService auditLogService;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public Map<String, Object> getCurrentUser(String username) {
        User user = getUserByUsername(username);
        if (!user.isActive()) {
            throw new AccessDeniedException("Your account has been deactivated.");
        }
        return userMapper.toPayload(user, null);
    }

    @Transactional
    public Map<String, Object> updateProfile(String username, UpdateProfileRequest req) {
        User user = getUserByUsername(username);
        if (req.fullName() != null && !req.fullName().isBlank()) {
            user.setFullName(req.fullName().trim());
        }
        if (req.jobTitle() != null && !req.jobTitle().isBlank()) {
            user.setJobTitle(req.jobTitle().trim());
        }

        userRepository.save(user);
        auditLogService.log(user.getUsername(), "UPDATED_PROFILE", null);
        return userMapper.toPayload(user, null);
    }

    @Transactional
    public Map<String, Object> changeUsername(String currentUsername, String rawNewUsername) {
        User user = getUserByUsername(currentUsername);
        String raw = rawNewUsername != null ? rawNewUsername.trim().toLowerCase() : "";
        String cleanHandle = raw.startsWith("@") ? raw.substring(1) : raw;

        if (!cleanHandle.matches("^[a-z0-9_]{3,20}$")) {
            throw new BadRequestException("Invalid username! Use 3–20 lowercase letters, numbers, or underscores.");
        }
        String newUsername = "@" + cleanHandle;

        if (newUsername.equals(user.getUsername())) {
            throw new BadRequestException("New username is the same as your current username.");
        }

        if (user.getLastUsernameChangedAt() != null) {
            LocalDateTime nextAllowed = user.getLastUsernameChangedAt().plusDays(7);
            if (LocalDateTime.now().isBefore(nextAllowed)) {
                Duration rem = Duration.between(LocalDateTime.now(), nextAllowed);
                throw new BadRequestException("Username can only be changed once every 7 days. Please wait "
                        + rem.toDays() + " day(s) and " + rem.toHoursPart() + " hour(s).");
            }
        }

        if (userRepository.findByUsername(newUsername).isPresent()) {
            throw new BadRequestException("Username '" + newUsername + "' is already taken!");
        }

        String oldUsername = user.getUsername();
        user.setUsername(newUsername);
        user.setLastUsernameChangedAt(LocalDateTime.now());
        userRepository.save(user);

        String newToken = jwtService.generateToken(user);
        auditLogService.log(newUsername, "CHANGED_USERNAME_FROM_" + oldUsername, null);
        return userMapper.toPayload(user, newToken);
    }

    @Transactional
    public Map<String, Object> changePassword(String username, ChangePasswordRequest req) {
        User user = getUserByUsername(username);

        String oldPassword = req.oldPassword();
        String newPassword = req.newPassword();
        String confirmPassword = req.confirmPassword();

        if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
            throw new BadRequestException("Current (old) password is incorrect!");
        }

        if (user.getLastPasswordChangedAt() != null) {
            LocalDateTime nextAllowed = user.getLastPasswordChangedAt().plusDays(60);
            if (LocalDateTime.now().isBefore(nextAllowed)) {
                long daysLeft = Duration.between(LocalDateTime.now(), nextAllowed).toDays();
                throw new BadRequestException("Password can only be changed once every 60 days. Please wait "
                        + (daysLeft + 1) + " more day(s).");
            }
        }

        if (!newPassword.equals(confirmPassword)) {
            throw new BadRequestException("New password and Confirm password do not match!");
        }
        if (passwordEncoder.matches(newPassword, user.getPassword())) {
            throw new BadRequestException("New password cannot be the same as your old password.");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        user.setLastPasswordChangedAt(LocalDateTime.now());
        userRepository.save(user);

        auditLogService.log(user.getUsername(), "CHANGED_PASSWORD", null);

        Map<String, Object> res = userMapper.toPayload(user, null);
        res.put("message", "Password updated successfully! Next change available in 60 days.");
        return res;
    }

    @Transactional
    public Map<String, Object> updateUserRole(Long id, String roleStr, String adminUsername) {
        User target = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + id));

        if (target.getUsername().equals(adminUsername)) {
            throw new AccessDeniedException("You cannot change your own admin role.");
        }

        Role newRole;
        try {
            newRole = Role.valueOf(roleStr);
        } catch (Exception e) {
            throw new BadRequestException("Invalid role value: " + roleStr);
        }

        if (newRole == Role.FINANCE_ADMIN && target.getRole() != Role.FINANCE_ADMIN
                && userRepository.existsByRoleAndActiveTrue(Role.FINANCE_ADMIN)) {
            throw new BadRequestException("Only one Finance Admin is allowed in the system.");
        }

        if (newRole == Role.MANAGER && target.getRole() != Role.MANAGER
                && userRepository.existsByRoleAndDepartmentAndActiveTrue(Role.MANAGER, target.getDepartment())) {
            throw new BadRequestException(target.getDepartment() + " already has a Manager.");
        }

        Role oldRole = target.getRole();
        target.setRole(newRole);
        target.setRoleChangeNotice("Your workspace role was updated from " + oldRole + " to " + newRole + ".");
        userRepository.save(target);

        auditLogService.log(adminUsername, "CHANGED_ROLE_" + target.getUsername() + "_TO_" + newRole, null);
        return Map.of("message", "Role updated", "role", newRole.name());
    }

    @Transactional
    public Map<String, String> kickUser(Long id, String adminUsername) {
        User target = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + id));

        if (target.getRole() == Role.FINANCE_ADMIN) {
            throw new AccessDeniedException("Cannot kick out the Finance Admin.");
        }
        if (target.getUsername().equals(adminUsername)) {
            throw new AccessDeniedException("You cannot kick out your own account.");
        }

        target.setActive(false);
        userRepository.save(target);

        auditLogService.log(adminUsername, "DEACTIVATED_USER_" + target.getUsername(), null);
        return Map.of("message", "User " + target.getUsername() + " has been deactivated.");
    }

    public List<UserSummaryResponse> getAllUsers() {
        return userRepository.findByActiveTrue().stream().map(u -> new UserSummaryResponse(
                u.getId(),
                u.getUsername(),
                u.getEmail(),
                u.getFullName(),
                u.getDepartment() != null ? u.getDepartment() : "-",
                u.getJobTitle() != null ? u.getJobTitle() : "-",
                u.getRole().name()
        )).toList();
    }

    private User getUserByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));
    }
}