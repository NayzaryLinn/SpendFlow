// ResetPasswordRequest.java
package com.mmh.Spring_Security.Dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

@Schema(description = "Reset password payload after OTP verification")
public record ResetPasswordRequest(
        @Schema(description = "Registered account email address", example = "john.doe@company.com")
        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email format")
        String email,

        @Schema(description = "6-digit OTP code", example = "123456")
        @NotBlank(message = "OTP code is required")
        String otp,

        @Schema(description = "New strong password", example = "NewSecret@123")
        @NotBlank(message = "New password is required")
        @Pattern(regexp = ValidationConstants.PASSWORD_REGEX, message = ValidationConstants.PASSWORD_MSG)
        String newPassword,

        @Schema(description = "Confirmation of new password", example = "NewSecret@123")
        @NotBlank(message = "Confirm password is required")
        String confirmPassword
) {}