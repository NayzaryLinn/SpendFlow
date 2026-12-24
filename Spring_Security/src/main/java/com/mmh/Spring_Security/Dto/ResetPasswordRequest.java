// ResetPasswordRequest.java
package com.mmh.Spring_Security.Dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record ResetPasswordRequest(
        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email format")
        String email,

        @NotBlank(message = "OTP code is required")
        String otp,

        @NotBlank(message = "New password is required")
        @Pattern(regexp = ValidationConstants.PASSWORD_REGEX, message = ValidationConstants.PASSWORD_MSG)
        String newPassword,

        @NotBlank(message = "Confirm password is required")
        String confirmPassword
) {}