package com.mmh.Spring_Security.Controller;

import com.mmh.Spring_Security.Dto.*;
import com.mmh.Spring_Security.Service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Tag(name = "Users", description = "Authenticated user profile/credentials management and Finance Admin user administration")
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    @Operation(summary = "Get current user profile", description = "Returns profile and role metadata for the currently authenticated user.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Current user profile retrieved"),
        @ApiResponse(responseCode = "401", description = "Authentication required", content = @Content),
        @ApiResponse(responseCode = "403", description = "Account deactivated", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public Map<String, Object> getCurrentUser(Authentication auth) {
        return userService.getCurrentUser(auth.getName());
    }

    @PutMapping("/profile")
    @Operation(summary = "Update profile", description = "Updates the authenticated user's full name and/or job title.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Profile updated"),
        @ApiResponse(responseCode = "401", description = "Authentication required", content = @Content)
    })
    public Map<String, Object> updateProfile(@Valid @RequestBody UpdateProfileRequest body, Authentication auth) {
        return userService.updateProfile(auth.getName(), body);
    }

    @PutMapping("/username")
    @Operation(summary = "Change username", description = "Changes the authenticated user's username (subject to a 7-day cooldown) and issues a refreshed JWT token.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Username changed and new JWT returned"),
        @ApiResponse(responseCode = "400", description = "Invalid username, already taken, or 7-day cooldown active", content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
        @ApiResponse(responseCode = "401", description = "Authentication required", content = @Content)
    })
    public Map<String, Object> changeUsername(@Valid @RequestBody ChangeUsernameRequest body, Authentication auth) {
        return userService.changeUsername(auth.getName(), body.newUsername());
    }

    @PutMapping("/password")
    @Operation(summary = "Change password", description = "Changes the authenticated user's password (subject to a 60-day cooldown).")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Password updated"),
        @ApiResponse(responseCode = "400", description = "Incorrect current password, mismatch, or 60-day cooldown active", content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
        @ApiResponse(responseCode = "401", description = "Authentication required", content = @Content)
    })
    public Map<String, Object> changePassword(@Valid @RequestBody ChangePasswordRequest body, Authentication auth) {
        return userService.changePassword(auth.getName(), body);
    }

    @PutMapping("/{id}/role")
    @PreAuthorize("hasRole('FINANCE_ADMIN')")
    @Operation(summary = "Update user role", description = "Assigns a new role to a user (Finance Admin only, enforces single-admin and one-manager-per-department rules).")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "User role updated"),
        @ApiResponse(responseCode = "400", description = "Invalid role or department/admin rule conflict", content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
        @ApiResponse(responseCode = "401", description = "Authentication required", content = @Content),
        @ApiResponse(responseCode = "403", description = "Requires FINANCE_ADMIN role or cannot change own role", content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
        @ApiResponse(responseCode = "404", description = "User not found", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public Map<String, Object> updateUserRole(
            @Parameter(description = "Target user ID", required = true) @PathVariable Long id,
            @Valid @RequestBody UpdateUserRoleRequest body,
            Authentication auth) {
        return userService.updateUserRole(id, body.role(), auth.getName());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('FINANCE_ADMIN')")
    @Operation(summary = "Deactivate user", description = "Deactivates a non-admin user account (Finance Admin only).")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "User deactivated"),
        @ApiResponse(responseCode = "401", description = "Authentication required", content = @Content),
        @ApiResponse(responseCode = "403", description = "Requires FINANCE_ADMIN role or cannot deactivate admin/self", content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
        @ApiResponse(responseCode = "404", description = "User not found", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public Map<String, String> kickUser(
            @Parameter(description = "Target user ID", required = true) @PathVariable Long id,
            Authentication auth) {
        return userService.kickUser(id, auth.getName());
    }

    @GetMapping
    @PreAuthorize("hasRole('FINANCE_ADMIN')")
    @Operation(summary = "List active users", description = "Returns all active users in the workspace (Finance Admin only).")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Active users retrieved"),
        @ApiResponse(responseCode = "401", description = "Authentication required", content = @Content),
        @ApiResponse(responseCode = "403", description = "Requires FINANCE_ADMIN role", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public List<UserSummaryResponse> getAllUsers() {
        return userService.getAllUsers();
    }
}