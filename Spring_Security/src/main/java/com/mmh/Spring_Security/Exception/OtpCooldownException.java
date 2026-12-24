package com.mmh.Spring_Security.Exception;

import lombok.Getter;

@Getter
public class OtpCooldownException extends RuntimeException {
    private final long remainingSeconds;
    private final int attempt;

    public OtpCooldownException(String message, long remainingSeconds, int attempt) {
        super(message);
        this.remainingSeconds = remainingSeconds;
        this.attempt = attempt;
    }
}
