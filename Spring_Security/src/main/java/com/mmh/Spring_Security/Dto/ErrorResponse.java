package com.mmh.Spring_Security.Dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.time.LocalDateTime;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record ErrorResponse(
        LocalDateTime timestamp,
        int status,
        String error,
        String message,
        Long remainingSeconds,
        Integer attempt
) {
    public ErrorResponse(int status, String error, String message) {
        this(LocalDateTime.now(), status, error, message, null, null);
    }

    public ErrorResponse(int status, String error, String message, Long remainingSeconds, Integer attempt) {
        this(LocalDateTime.now(), status, error, message, remainingSeconds, attempt);
    }
}