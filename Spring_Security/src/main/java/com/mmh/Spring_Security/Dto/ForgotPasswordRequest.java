package com.mmh.Spring_Security.Dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record ForgotPasswordRequest(
        @NotBlank(message = "Please enter your registered email address.")
        @Email(message = "Invalid email format")
        String email
) {}