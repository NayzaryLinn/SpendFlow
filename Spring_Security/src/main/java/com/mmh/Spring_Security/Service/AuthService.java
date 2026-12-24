package com.mmh.Spring_Security.Service;

import com.mmh.Spring_Security.Dto.AuthRequest;
import com.mmh.Spring_Security.Dto.RegisterRequest;
import com.mmh.Spring_Security.Dto.ResetPasswordRequest;
import com.mmh.Spring_Security.Entity.Role;
import com.mmh.Spring_Security.Entity.User;
import com.mmh.Spring_Security.Exception.BadRequestException;
import com.mmh.Spring_Security.Exception.OtpCooldownException;
import com.mmh.Spring_Security.Exception.ResourceNotFoundException;
import com.mmh.Spring_Security.Mapper.UserMapper;
import com.mmh.Spring_Security.Repository.UserRepository;
import com.mmh.Spring_Security.Security.JwtService;
import com.mmh.Spring_Security.Security.TokenBlacklistService;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final JwtService jwtService;
    private final TokenBlacklistService tokenBlacklistService;
    private final AuditLogService auditLogService;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    private record OtpRateState(int requestCount, LocalDateTime nextAllowedAt, LocalDateTime windowStart) {}
    private final Map<String, OtpRateState> otpRateLimiter = new ConcurrentHashMap<>();

    public Map<String, Object> getRoleAvailability() {
        boolean adminExists = userRepository.existsByRoleAndActiveTrue(Role.FINANCE_ADMIN);
        List<String> takenManagerDepartments = userRepository.findByRoleAndActiveTrue(Role.MANAGER).stream()
                .map(User::getDepartment)
                .filter(dept -> dept != null && !dept.isBlank())
                .distinct()
                .toList();

        return Map.of(
                "adminExists", adminExists,
                "takenManagerDepartments", takenManagerDepartments
        );
    }

    private int getProgressiveCooldownSeconds(int requestCount) {
        return switch (requestCount) {
            case 1 -> 30;
            case 2 -> 45;
            case 3 -> 60;
            case 4 -> 120;
            default -> 180;
        };
    }

    private String formatWaitTime(long seconds) {
        if (seconds < 60) return seconds + "s";
        long mins = seconds / 60;
        long secs = seconds % 60;
        return mins + "m " + (secs < 10 ? "0" : "") + secs + "s";
    }

    private String generateUniqueUsernameFromEmail(String email) {
        String localPart = email.split("@")[0]
                .toLowerCase()
                .replaceAll("[^a-z0-9_]", "_");
        if (localPart.length() < 3) {
            localPart = localPart + "_user";
        }
        if (localPart.length() > 18) {
            localPart = localPart.substring(0, 18);
        }

        String candidate = "@" + localPart;
        SecureRandom random = new SecureRandom();
        while (userRepository.findByUsername(candidate).isPresent()) {
            candidate = "@" + localPart + "_" + (100 + random.nextInt(900));
        }
        return candidate;
    }

    @Scheduled(fixedRate = 3_600_000) // Cleanup every 1 hour
    public void cleanupExpiredOtpLimits() {
        LocalDateTime now = LocalDateTime.now();
        otpRateLimiter.entrySet().removeIf(entry ->
                Duration.between(entry.getValue().windowStart(), now).toHours() >= 24);
    }

    @Transactional
    public Map<String, Object> login(AuthRequest request) {
        String input = request.identifier().trim().toLowerCase();

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(input, request.password())
        );

        User user = userRepository.findByUsernameOrEmail(input, input)
                .orElseThrow(() -> new ResourceNotFoundException("User account not found."));

        if (!user.isActive()) {
            throw new AccessDeniedException("Your account has been deactivated by Admin.");
        }

        String token = jwtService.generateToken(user);

        String notice = user.getRoleChangeNotice();
        if (notice != null) {
            user.setRoleChangeNotice(null);
            userRepository.save(user);
        }

        auditLogService.log(user.getUsername(), "USER_LOGIN", null);

        Map<String, Object> payload = userMapper.toPayload(user, token);
        if (notice != null) {
            payload.put("roleChangeNotice", notice);
        }
        return payload;
    }

    public Map<String, String> logout(String authHeader, Authentication auth) {
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String jwt = authHeader.substring(7);
            tokenBlacklistService.blacklistToken(jwt, jwtService.extractExpiration(jwt));
        }
        if (auth != null) {
            auditLogService.log(auth.getName(), "USER_LOGOUT", null);
        }
        return Map.of("message", "Logged out and token revoked successfully.");
    }

    @Transactional
    public Map<String, Object> register(RegisterRequest req) {
        String cleanEmail = req.email().trim().toLowerCase();

        if (userRepository.findByEmail(cleanEmail).isPresent()) {
            throw new BadRequestException("Email '" + cleanEmail + "' is already registered!");
        }

        // Single Finance Admin Rule (Active only)
        if (req.role() == Role.FINANCE_ADMIN && userRepository.existsByRoleAndActiveTrue(Role.FINANCE_ADMIN)) {
            throw new BadRequestException("Finance Admin already exists. Only one admin account is allowed.");
        }

        // One Manager Per Department Rule (Active only)
        if (req.role() == Role.MANAGER && userRepository.existsByRoleAndDepartmentAndActiveTrue(Role.MANAGER, req.department())) {
            throw new BadRequestException("A Manager already exists for " + req.department() + ".");
        }

        String rawUsername = req.username() != null ? req.username().trim().toLowerCase() : "";
        String cleanUsername;

        if (rawUsername.isEmpty()) {
            cleanUsername = generateUniqueUsernameFromEmail(cleanEmail);
        } else {
            String handle = rawUsername.startsWith("@") ? rawUsername.substring(1) : rawUsername;
            if (!handle.matches("^[a-z0-9_]{3,25}$")) {
                throw new BadRequestException("Username must contain 3–25 lowercase letters, numbers, or '_' (e.g., john_doe).");
            }
            cleanUsername = "@" + handle;
            if (userRepository.findByUsername(cleanUsername).isPresent()) {
                throw new BadRequestException("Username '" + cleanUsername + "' is already taken!");
            }
        }

        User user = User.builder()
                .fullName(req.fullName().trim())
                .username(cleanUsername)
                .email(cleanEmail)
                .password(passwordEncoder.encode(req.password()))
                .department(req.department())
                .jobTitle("Team Member")
                .role(req.role())
                .active(true)
                .build();

        userRepository.save(user);
        emailService.sendWelcomeEmail(user.getEmail(), user.getFullName(), user.getUsername(), user.getRole().name());
        auditLogService.log(user.getUsername(), "USER_REGISTERED", null);

        return Map.of(
                "message", "Account created! Your username is " + user.getUsername() + ". Welcome email sent to " + user.getEmail(),
                "username", user.getUsername()
        );
    }

    @Transactional
    public Map<String, Object> sendForgotPasswordOtp(String rawEmail) {
        String email = rawEmail != null ? rawEmail.trim().toLowerCase() : "";
        if (email.isBlank()) {
            throw new BadRequestException("Please enter your registered email address.");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("No account found with email: " + email));

        LocalDateTime now = LocalDateTime.now();
        OtpRateState currentState = otpRateLimiter.get(email);

        if (currentState != null && Duration.between(currentState.windowStart(), now).toHours() >= 24) {
            currentState = null;
            otpRateLimiter.remove(email);
        }

        if (currentState != null) {
            if (now.isBefore(currentState.nextAllowedAt())) {
                long remaining = Math.max(1, Duration.between(now, currentState.nextAllowedAt()).getSeconds());
                throw new OtpCooldownException(
                        "Please wait " + formatWaitTime(remaining) + " before requesting another OTP.",
                        remaining,
                        currentState.requestCount()
                );
            }
            if (currentState.requestCount() >= 8) {
                throw new OtpCooldownException(
                        "Daily OTP request limit reached (8/day). Please try again tomorrow.",
                        180,
                        currentState.requestCount()
                );
            }
        }

        int nextCount = (currentState == null) ? 1 : currentState.requestCount() + 1;
        int cooldownSeconds = getProgressiveCooldownSeconds(nextCount);
        LocalDateTime windowStart = (currentState == null) ? now : currentState.windowStart();

        String otp = String.format("%06d", new SecureRandom().nextInt(1_000_000));
        user.setResetOtp(otp);
        user.setOtpExpiry(now.plusMinutes(10));
        user.setOtpAttempts(0);
        user.setOtpVerified(false);
        userRepository.save(user);

        emailService.sendOtpEmail(user.getEmail(), user.getFullName(), otp);
        otpRateLimiter.put(email, new OtpRateState(nextCount, now.plusSeconds(cooldownSeconds), windowStart));
        auditLogService.log(user.getUsername(), "OTP_SENT", null);

        return Map.of(
                "message", "A 6-digit OTP has been sent to " + user.getEmail(),
                "cooldownSeconds", cooldownSeconds,
                "attempt", nextCount
        );
    }

    @Transactional(noRollbackFor = BadRequestException.class)
    public Map<String, String> verifyOtp(String rawEmail, String rawOtp) {
        String email = rawEmail != null ? rawEmail.trim().toLowerCase() : "";
        String otp = rawOtp != null ? rawOtp.trim() : "";

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("No account found with email: " + email));

        if (user.getResetOtp() == null || user.getOtpExpiry() == null) {
            throw new BadRequestException("No OTP request found. Please request a new OTP.");
        }
        if (LocalDateTime.now().isAfter(user.getOtpExpiry())) {
            user.setResetOtp(null);
            user.setOtpExpiry(null);
            userRepository.save(user);
            throw new BadRequestException("OTP has expired. Please tap Resend OTP.");
        }
        if (user.getOtpAttempts() >= 5) {
            user.setResetOtp(null);
            user.setOtpExpiry(null);
            user.setOtpVerified(false);
            userRepository.save(user);
            throw new BadRequestException("Too many invalid attempts. Please tap Resend OTP.");
        }
        if (!user.getResetOtp().equals(otp)) {
            int attempts = user.getOtpAttempts() + 1;
            user.setOtpAttempts(attempts);
            if (attempts >= 5) {
                user.setResetOtp(null);
                user.setOtpExpiry(null);
            }
            userRepository.save(user);
            int left = Math.max(0, 5 - attempts);
            throw new BadRequestException(left > 0
                    ? "Invalid OTP code. (" + left + " attempt(s) remaining)"
                    : "Too many invalid attempts. OTP invalidated — please request a new one.");
        }

        user.setOtpVerified(true);
        userRepository.save(user);
        return Map.of("message", "OTP verified! Please set your new password.");
    }

    @Transactional
    public Map<String, String> resetPassword(ResetPasswordRequest req) {
        String email = req.email().trim().toLowerCase();
        String otp = req.otp().trim();
        String newPassword = req.newPassword();
        String confirmPassword = req.confirmPassword();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("No account found with email: " + email));

        if (!user.isOtpVerified() || user.getResetOtp() == null || user.getOtpExpiry() == null) {
            throw new AccessDeniedException("Please verify your OTP first.");
        }
        if (LocalDateTime.now().isAfter(user.getOtpExpiry())) {
            throw new BadRequestException("OTP session expired. Please request a new OTP.");
        }
        if (!user.getResetOtp().equals(otp)) {
            throw new AccessDeniedException("Invalid OTP verification.");
        }
        if (!newPassword.equals(confirmPassword)) {
            throw new BadRequestException("New password and Confirm password do not match!");
        }
        if (passwordEncoder.matches(newPassword, user.getPassword())) {
            throw new BadRequestException("New password cannot be the same as your previous password.");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        user.setResetOtp(null);
        user.setOtpExpiry(null);
        user.setOtpAttempts(0);
        user.setOtpVerified(false);
        user.setLastPasswordChangedAt(LocalDateTime.now());
        userRepository.save(user);

        otpRateLimiter.remove(email);
        auditLogService.log(user.getUsername(), "PASSWORD_RESET_OTP", null);

        return Map.of("message", "Password reset successfully! You can now sign in.");
    }
}