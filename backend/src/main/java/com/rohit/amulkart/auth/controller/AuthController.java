package com.rohit.amulkart.auth.controller;

import com.rohit.amulkart.auth.dto.*;
import com.rohit.amulkart.auth.service.AuthService;
import com.rohit.amulkart.user.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService auth;
    private final UserService users;

    public AuthController(AuthService a, UserService u) {
        auth = a;
        users = u;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, String> register(@Valid @RequestBody RegisterRequest r) {
        users.register(r);
        return Map.of("message", "Registration submitted. Please wait for admin approval.");
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest r) {
        return auth.login(r);
    }
}