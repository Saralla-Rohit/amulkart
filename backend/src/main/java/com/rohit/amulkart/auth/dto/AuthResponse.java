package com.rohit.amulkart.auth.dto;

public record AuthResponse(String token, String username, String fullName, String role) {
}