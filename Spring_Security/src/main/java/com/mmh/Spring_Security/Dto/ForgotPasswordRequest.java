package com.mmh.Spring_Security.Dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

@Schema(description = "Forgot password OTP request payload")
public record ForgotPasswordRequest(
        @Schema(description = "Registered account email address", example = "john.doe@company.com")
        @NotBlank(message = "Please enter your registered email address.")
        @Email(message = "Invalid email format")
        String email
) {}