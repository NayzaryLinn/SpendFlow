package com.mmh.Spring_Security.Controller;

import com.mmh.Spring_Security.Dto.*;
import com.mmh.Spring_Security.Service.UserService;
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
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public Map<String, Object> getCurrentUser(Authentication auth) {
        return userService.getCurrentUser(auth.getName());
    }

    @PutMapping("/profile")
    public Map<String, Object> updateProfile(@Valid @RequestBody UpdateProfileRequest body, Authentication auth) {
        return userService.updateProfile(auth.getName(), body);
    }

    @PutMapping("/username")
    public Map<String, Object> changeUsername(@Valid @RequestBody ChangeUsernameRequest body, Authentication auth) {
        return userService.changeUsername(auth.getName(), body.newUsername());
    }

    @PutMapping("/password")
    public Map<String, Object> changePassword(@Valid @RequestBody ChangePasswordRequest body, Authentication auth) {
        return userService.changePassword(auth.getName(), body);
    }

    @PutMapping("/{id}/role")
    @PreAuthorize("hasRole('FINANCE_ADMIN')")
    public Map<String, Object> updateUserRole(@PathVariable Long id, @Valid @RequestBody UpdateUserRoleRequest body, Authentication auth) {
        return userService.updateUserRole(id, body.role(), auth.getName());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('FINANCE_ADMIN')")
    public Map<String, String> kickUser(@PathVariable Long id, Authentication auth) {
        return userService.kickUser(id, auth.getName());
    }

    @GetMapping
    @PreAuthorize("hasRole('FINANCE_ADMIN')")
    public List<UserSummaryResponse> getAllUsers() {
        return userService.getAllUsers();
    }
}