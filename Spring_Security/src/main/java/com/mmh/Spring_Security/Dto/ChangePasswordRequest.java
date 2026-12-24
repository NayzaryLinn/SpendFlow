package com.mmh.Spring_Security.Dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record ChangePasswordRequest(
        @NotBlank(message = "Current (old) password is required")
        String oldPassword,

        @NotBlank(message = "New password is required")
        @Pattern(regexp = ValidationConstants.PASSWORD_REGEX, message = ValidationConstants.PASSWORD_MSG)
        String newPassword,

        @NotBlank(message = "Confirm password is required")
        String confirmPassword
) {}