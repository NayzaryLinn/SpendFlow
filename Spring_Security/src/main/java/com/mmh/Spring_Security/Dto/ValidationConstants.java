package com.mmh.Spring_Security.Dto;

public final class ValidationConstants {
    private ValidationConstants() {}

    public static final String PASSWORD_REGEX = "^(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{8,}$";
    
    public static final String PASSWORD_MSG = "Password must be 8+ chars with at least 1 uppercase letter, 1 number, and 1 special character";
}