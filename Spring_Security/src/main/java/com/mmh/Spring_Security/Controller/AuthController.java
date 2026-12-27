package com.mmh.Spring_Security.Controller;

import com.mmh.Spring_Security.Dto.*;
import com.mmh.Spring_Security.Service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Public registration, login, password reset OTP, and JWT logout endpoints")
public class AuthController {

    private final AuthService authService;

    @GetMapping("/availability")
    @SecurityRequirements
    @Operation(summary = "Check role availability", description = "Checks whether a Finance Admin already exists and lists departments that already have an active Manager.")
    @ApiResponse(responseCode = "200", description = "Role availability retrieved")
    public Map<String, Object> getRoleAvailability() {
        return authService.getRoleAvailability();
    }

    @PostMapping("/login")
    @SecurityRequirements
    @Operation(summary = "Sign in", description = "Authenticates a user by username or email and password, returning a JWT token and user profile payload.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Authenticated successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid request input", content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
        @ApiResponse(responseCode = "401", description = "Invalid username/email or password", content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
        @ApiResponse(responseCode = "403", description = "Account deactivated", content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
        @ApiResponse(responseCode = "429", description = "Too many login attempts", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public Map<String, Object> login(@Valid @RequestBody AuthRequest request) {
        return authService.login(request);
    }

    @PostMapping("/logout")
    @Operation(summary = "Sign out", description = "Revokes the current Bearer JWT token by adding it to the token blacklist.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Logged out and token revoked"),
        @ApiResponse(responseCode = "401", description = "Authentication required", content = @Content)
    })
    public Map<String, String> logout(HttpServletRequest request, Authentication auth) {
        return authService.logout(request.getHeader("Authorization"), auth);
    }

    @PostMapping("/register")
    @SecurityRequirements
    @Operation(summary = "Register a new user", description = "Creates a new Employee, Manager, or Finance Admin account subject to single-admin and one-manager-per-department rules.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Account created"),
        @ApiResponse(responseCode = "400", description = "Validation error or role/email/username conflict", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public Map<String, Object> register(@Valid @RequestBody RegisterRequest req) {
        return authService.register(req);
    }

    @PostMapping("/forgot-password")
    @SecurityRequirements
    @Operation(summary = "Request password reset OTP", description = "Sends a 6-digit password reset OTP to the registered email address with progressive cooldown rate limiting.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "OTP sent to email"),
        @ApiResponse(responseCode = "400", description = "Invalid email format", content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
        @ApiResponse(responseCode = "404", description = "Email not found", content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
        @ApiResponse(responseCode = "429", description = "OTP cooldown or rate limit active", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public Map<String, Object> forgotPassword(@Valid @RequestBody ForgotPasswordRequest body) {
        return authService.sendForgotPasswordOtp(body.email());
    }

    @PostMapping("/verify-otp")
    @SecurityRequirements
    @Operation(summary = "Verify password reset OTP", description = "Validates the 6-digit OTP sent to the user's email before allowing password reset.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "OTP verified"),
        @ApiResponse(responseCode = "400", description = "Invalid, expired, or exhausted OTP", content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
        @ApiResponse(responseCode = "404", description = "Email not found", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public Map<String, String> verifyOtp(@Valid @RequestBody VerifyOtpRequest body) {
        return authService.verifyOtp(body.email(), body.otp());
    }

    @PostMapping("/reset-password")
    @SecurityRequirements
    @Operation(summary = "Reset password with verified OTP", description = "Updates the user's password after OTP verification.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Password reset successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid input, expired OTP, or password mismatch", content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
        @ApiResponse(responseCode = "403", description = "OTP not verified", content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
        @ApiResponse(responseCode = "404", description = "Email not found", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public Map<String, String> resetPassword(@Valid @RequestBody ResetPasswordRequest body) {
        return authService.resetPassword(body);
    }
}