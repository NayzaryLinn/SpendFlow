package com.mmh.Spring_Security.Dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

@Schema(description = "OTP verification payload")
public record VerifyOtpRequest(
        @Schema(description = "Registered account email address", example = "john.doe@company.com")
        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email format")
        String email,

        @Schema(description = "6-digit OTP code", example = "123456")
        @NotBlank(message = "OTP code is required")
        String otp
) {}