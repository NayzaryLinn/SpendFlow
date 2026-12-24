package com.mmh.Spring_Security.Dto;

public record AuthResponse(String token, String username, String fullName, String role) {

}
