package com.mmh.Spring_Security.Dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

@Schema(description = "Change password payload")
public record ChangePasswordRequest(
        @Schema(description = "Current password", example = "OldSecret@123")
        @NotBlank(message = "Current (old) password is required")
        String oldPassword,

        @Schema(description = "New strong password", example = "NewSecret@123")
        @NotBlank(message = "New password is required")
        @Pattern(regexp = ValidationConstants.PASSWORD_REGEX, message = ValidationConstants.PASSWORD_MSG)
        String newPassword,

        @Schema(description = "Confirmation of new password", example = "NewSecret@123")
        @NotBlank(message = "Confirm password is required")
        String confirmPassword
) {}