package com.rohit.amulkart.auth.dto;

import jakarta.validation.constraints.*;

public record RegisterRequest(@NotBlank @Size(min = 3, max = 60) String username,
        @NotBlank @Size(min = 8, max = 72) String password, @NotBlank @Size(max = 120) String fullName,
        @NotBlank @Pattern(regexp = "^[0-9]{10,15}$", message = "Enter a valid mobile number") String mobileNumber) {
}