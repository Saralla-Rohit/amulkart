package com.rohit.amulkart.auth.service;

import org.springframework.security.core.AuthenticationException;
import com.rohit.amulkart.auth.dto.*;
import com.rohit.amulkart.common.ApiException;
import com.rohit.amulkart.security.JwtService;
import com.rohit.amulkart.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.*;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    private final AuthenticationManager manager;
    private final UserRepository users;
    private final JwtService jwt;

    public AuthService(AuthenticationManager manager, UserRepository users, JwtService jwt) {
        this.manager = manager;
        this.users = users;
        this.jwt = jwt;
    }

    public AuthResponse login(LoginRequest req) {
        var u = users.findByUsername(req.username())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid username or password"));
        if (!u.isActive() || (!u.getRole().name().equals("ADMIN") && !u.getAccountStatus().name().equals("APPROVED")))
            throw new ApiException(HttpStatus.FORBIDDEN, "Your account is awaiting approval or is inactive");
        try {
            manager.authenticate(new UsernamePasswordAuthenticationToken(req.username(), req.password()));
        } catch (AuthenticationException e) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid username or password");
        }
        return new AuthResponse(jwt.generate(u.getUsername(), u.getRole().name()), u.getUsername(), u.getFullName(),
                u.getRole().name());
    }
}