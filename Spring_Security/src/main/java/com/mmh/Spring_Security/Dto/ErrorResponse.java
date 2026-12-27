package com.mmh.Spring_Security.Dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;

@Schema(description = "Standard API error response")
@JsonInclude(JsonInclude.Include.NON_NULL)
public record ErrorResponse(
        @Schema(description = "Error timestamp")
        LocalDateTime timestamp,
        @Schema(description = "HTTP status code", example = "400")
        int status,
        @Schema(description = "HTTP error reason phrase", example = "Bad Request")
        String error,
        @Schema(description = "Human-readable error message", example = "Invalid request input.")
        String message,
        @Schema(description = "Remaining cooldown seconds (present on OTP rate-limit 429 responses)")
        Long remainingSeconds,
        @Schema(description = "OTP attempt count (present on OTP rate-limit 429 responses)")
        Integer attempt
) {
    public ErrorResponse(int status, String error, String message) {
        this(LocalDateTime.now(), status, error, message, null, null);
    }

    public ErrorResponse(int status, String error, String message, Long remainingSeconds, Integer attempt) {
        this(LocalDateTime.now(), status, error, message, remainingSeconds, attempt);
    }
}